/**
 * CongoDBAxios.js
 * Offline-First Axios Wrapper (Library-Grade)
 *
 * READS (GET/HEAD/OPTIONS):
 * - Cache-first
 * - Request-scoped callbacks
 * - No queue, no replay, no central handlers
 *
 * WRITES (POST/PUT/PATCH/DELETE):
 * - Request-scoped handlers only
 * - No centralized handler registry
 * - Offline queue stores transport data only
 */


export class CongoDBAxios {
  constructor({ db, axios, autoSync = true, debug = false }) {
    if (!db) throw new Error("CongoDB instance is required.");
    if (!axios) throw new Error("Axios instance is required.");

    this.db = db;
    this.axios = axios;
    this.autoSync = autoSync;
    this.debug = debug;
    this.queueTableName = "_congo_api_queue";
    this.requestInterceptors = [];

    this.initPromise = this._initQueue();

    this.initPromise.then(() => {
      if (this.autoSync) {
        if (this._isOnline()) this.sync();
        window.addEventListener("online", () => this.sync());
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Request Interceptors                                  */
  /* ------------------------------------------------------------------ */

  useRequestInterceptor(fn) {
    this.requestInterceptors.push(fn);
  }

  async _applyInterceptors(config) {
    let conf = { ...config };
    for (const fn of this.requestInterceptors) {
      conf = await fn(conf);
    }
    return conf;
  }

  /* ------------------------------------------------------------------ */
  /* Queue Initialization (SEMANTIC-FREE)                               */
  /* ------------------------------------------------------------------ */

  async _initQueue() {
    const maxRetries = 10;
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const dbData = await this.db.getDB();

        if (!dbData.tables[this.queueTableName]) {
          await this.db.execute(`
                        CREATE TABLE ${this.queueTableName} (
                            id INT AUTO_INCREMENT PRIMARY KEY,
                            method TEXT,
                            url TEXT,
                            headers TEXT,
                            payload TEXT,
                            meta TEXT,
                            timestamp TEXT,
                            status TEXT
                        )
                    `);
        }
        return;
      } catch {
        attempt++;
        await new Promise(r => setTimeout(r, 400));
      }
    }

    throw new Error("Failed to initialize offline queue");
  }

  /* ------------------------------------------------------------------ */
  /* READ PATH — RESTORED VERBATIM            */
  /* ------------------------------------------------------------------ */

  async _read(method, url, options = {}) {
    options = await this._applyInterceptors(options);
    const { checkLocal, onServerData, strategy = 'cache-first', ...axiosConfig } = options;

    // 0️ Network-first Priority
    if (strategy === 'network-first' && this._isOnline()) {
      try {
        const response = await this.axios[method.toLowerCase()](url, axiosConfig);

        // Opportunistic Cache update
        if (onServerData) {
          try { await onServerData(this.db, response.data); } catch (e) { console.error(e); }
        }

        return {
          data: response.data,
          source: "server",
          status: response.status,
          headers: response.headers
        };
      } catch (e) {
        console.warn('[CongoDBAxios] Network-first failed, attempting local fallback', e);
      }
    }

    // 1️ Local-first read
    if (checkLocal) {
      try {
        const localData = await checkLocal(this.db);

        // Strategy: local-only -> Always return local result (even if empty)
        // Strategy: cache-first -> Return if data exists, else fallthrough.
        const hasData = localData && !(Array.isArray(localData) && localData.length === 0);

        if (strategy === 'local-only' || hasData) {
          return { data: localData, source: "local", status: 200 };
        }
      } catch (e) {
        console.warn(`[CongoDBAxios] Local read failed for ${method}:`, e);
        if (strategy === 'local-only') throw e; // Rethrow if we can't fall back.
      }
    }

    // 2 Network fetch
    if (!this._isOnline()) {
      throw new Error(`Offline and no local data available for ${method}`);
    }

    const response = await this.axios[method.toLowerCase()](url, axiosConfig);

    // 3️ Background cache update
    if (onServerData) {
      try {
        await onServerData(this.db, response.data);
      } catch (e) {
        console.error("[CongoDBAxios] onServerData failed:", e);
      }
    }

    return {
      data: response.data,
      source: "server",
      status: response.status,
      headers: response.headers
    };
  }

  get(url, options) { return this._read("get", url, options); }
  head(url, options) { return this._read("head", url, options); }
  options(url, options) { return this._read("options", url, options); }

  /* ------------------------------------------------------------------ */
  /* WRITE PATH — REQUEST-SCOPED HANDLERS ONLY                           */
  /* ------------------------------------------------------------------ */

  async request(config) {
    await this.initPromise;

    const {
      method,
      url,
      data,
      axiosConfig = {},
      handlers = {}
    } = await this._applyInterceptors(config);

    if (!method || !url) {
      throw new Error("method and url are required");
    }

    const mutationId = crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const enrichedPayload =
      data && typeof data === "object"
        ? { ...data, _clientMutationId: mutationId }
        : data;

    const ctxBase = {
      db: this.db,
      mutationId,
      request: { method, url, data: enrichedPayload }
    };

    /*  Optimistic phase */
    if (handlers.optimistic) {
      await handlers.optimistic(ctxBase);
    }

    /*  Online path */
    if (this._isOnline()) {
      try {
        const response = await this._sendOnline(
          method,
          url,
          enrichedPayload,
          axiosConfig
        );

        if (handlers.onSuccess) {
          await handlers.onSuccess({
            ...ctxBase,
            response: response.data
          });
        }

        return {
          data: response.data,
          source: "server",
          status: response.status
        };

      } catch (err) {
        if (this.debug) {
          console.log('[CongoDBAxios] Request error:', err);
          console.log('[CongoDBAxios] Has response?', !!err.response);
          console.log('[CongoDBAxios] Error details:', err.message);
        }

        const status =
          err?.response?.status ??
          err?.status ??
          0;

        const isClientError =
          status >= 400 &&
          status < 500 &&
          status !== 429;

        if (handlers.onFailure) {
          await handlers.onFailure({ ...ctxBase, error: err });
        }

        if (isClientError) {
          throw err; // permanent failure → no queue
        }

        // 5xx / network → fall through to queue
        if (this.debug) {
          console.log('[CongoDBAxios] Falling through to queue (network error or 5xx)');
        }
      }
    }

    /* 3️⃣ Offline queue (NO SEMANTICS STORED) */
    await this._queueOffline({
      method,
      url,
      payload: enrichedPayload,
      meta: axiosConfig
    });

    return {
      data: enrichedPayload,
      source: "local-optimistic",
      offline: true,
      mutationId
    };
  }

  /* ------------------------------------------------------------------ */
  /* OFFLINE REPLAY — MECHANICAL ONLY                                    */
  /* ------------------------------------------------------------------ */

  async sync(handlersProvider) {
    await this.initPromise;
    console.log('[Wrapper Sync] Starting sync...');

    if (!this._isOnline()) {
      console.log('[Wrapper Sync] Offline, skipping sync');
      return;
    }

    const res = await this.db.execute(
      `SELECT * FROM ${this.queueTableName} WHERE status = 'pending'`
    );

    const pending = (res.result || []).sort((a, b) => a.id - b.id);
    console.log(`[Wrapper Sync] Found ${pending.length} pending items in queue`);

    for (const item of pending) {
      console.log('[Wrapper Sync] Processing queue item:', item.id, item.method, item.url);
      let handlers = {}; // Declare here so it's accessible in catch block
      try {
        const payload = item.payload ? JSON.parse(atob(item.payload)) : undefined;
        const meta = JSON.parse(atob(item.meta || "e30="));

        handlers =
          typeof handlersProvider === "function"
            ? handlersProvider(item)
            : {};

        const response = await this._sendOnline(
          item.method.toLowerCase(),
          item.url,
          payload,
          meta
        );

        console.log('[Wrapper Sync] Item succeeded:', item.id);

        if (handlers?.onSuccess) {
          await handlers.onSuccess({
            db: this.db,
            mutationId: payload?._clientMutationId,
            request: { method: item.method, url: item.url, data: payload },
            response: response.data
          });
        }

        await this.db.execute(
          `DELETE FROM ${this.queueTableName} WHERE id = ${item.id}`
        );
        console.log('[Wrapper Sync] Item deleted from queue:', item.id);
      } catch (err) {
        console.error('[Wrapper Sync] Item failed:', item.id, err.message);

        const status = err?.response?.status ?? err?.status ?? 0;
        const isClientError = status >= 400 && status < 500 && status !== 429;

        if (isClientError) {
          // 4xx client error → mark as permanently failed
          console.log('[Wrapper Sync] Client error (4xx), marking as failed');
          await this.db.execute(
            `UPDATE ${this.queueTableName} SET status='failed' WHERE id=${item.id}`
          );
        } else {
          // 5xx or network error → keep as 'pending', stop sync to retry later
          console.log('[Wrapper Sync] Server/network error, keeping as pending. Will retry later.');
          break;
        }
      }
    }
    console.log('[Wrapper Sync] Sync complete');
  }

  /* ------------------------------------------------------------------ */
  /* Helpers                                                            */
  /* ------------------------------------------------------------------ */

  async _sendOnline(method, url, data, axiosConfig) {
    const lowerMethod = method.toLowerCase();
    if (lowerMethod === "delete") {
      return this.axios.delete(url, { ...axiosConfig, data });
    }
    return this.axios[lowerMethod](url, data, axiosConfig);
  }

  async _queueOffline(entry) {
    const esc = s => (s || "").replace(/'/g, "''");

    await this.db.execute(`
            INSERT INTO ${this.queueTableName}
              (method, url, payload, meta, timestamp, status)
            VALUES (
              '${esc(entry.method.toUpperCase())}',
              '${esc(entry.url)}',
              '${btoa(JSON.stringify(entry.payload || null))}',
              '${btoa(JSON.stringify(entry.meta || {}))}',
              '${new Date().toISOString()}',
              'pending'
            )
        `);
  }

  _isOnline() {
    if (window.CONGO_DB_FORCE_OFFLINE) return false;
    return navigator.onLine;
  }
}
