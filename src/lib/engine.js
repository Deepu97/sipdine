
// Enhanced CongoDB Database Class with Real-time File Sync
export class CongoDB {
    constructor(dbName = "default") {
        this.dbName = dbName;
        this.currentUser = null;
        this.currentFileHandle = null; // Track current file
        this.syncEnabled = false; // File sync status
        this.pendingOps = []; // Queue of operations that failed to write
        this.encryptionKey = null; // AES-GCM key for sync log encryption
        // initDB is now async and called explicitly
    }

    // ========== INDEXEDDB HELPERS ==========
    _getStore(mode = 'readonly') {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('CongoDB_Storage', 1);
            request.onupgradeneeded = e => e.target.result.createObjectStore('databases');
            request.onsuccess = () => resolve(request.result.transaction('databases', mode).objectStore('databases'));
            request.onerror = () => reject(request.error);
        });
    }

    async _idbGet(key) {
        const store = await this._getStore();
        return new Promise((resolve, reject) => {
            const req = store.get(key);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async _idbSet(key, val) {
        const store = await this._getStore('readwrite');
        return new Promise((resolve, reject) => {
            const req = store.put(val, key);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    async _idbRemove(key) {
        const store = await this._getStore('readwrite');
        return new Promise((resolve, reject) => {
            const req = store.delete(key);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    // Initialize database in IndexedDB
    async initDB() {
        const dbKey = `CongoDB_${this.dbName}`;
        const existing = await this._idbGet(dbKey);
        if (!existing) {
            await this._idbSet(dbKey, {
                tables: {},
                metadata: {
                    created: new Date().toISOString(),
                    lastModified: new Date().toISOString(),
                    version: '1.0',
                    lastAppliedHash: null // Track the last applied sync log entry hash
                }
            });
        }

        if (!localStorage.getItem('CongoDB_users')) {
            localStorage.setItem('CongoDB_users', JSON.stringify({
                tables: {
                    users: [
                        { id: 1, username: 'admin', password: 'admin123', role: 'admin', created: new Date().toISOString() }
                    ]
                }
            }));
        }

    }

    // Get database object
    async getDB() {
        const dbKey = `CongoDB_${this.dbName}`;
        const db = await this._idbGet(dbKey);
        if (!db) {
            throw new Error(`Database '${this.dbName}' not found. Please create it or switch to a valid database.`);
        }
        return db;
    }

    // Save database object
    async saveDB(db) {
        const dbKey = `CongoDB_${this.dbName}`;
        db.metadata.lastModified = new Date().toISOString();
        await this._idbSet(dbKey, db);
    }

    // Switch database
    async switchDatabase(dbName) {
        this.dbName = dbName;
        await this.initDB();
    }

    // Create new database
    async createDatabase(dbName) {
        if (!dbName) {
            throw new Error('Database name is required');
        }

        const dbKey = `CongoDB_${dbName}`;
        if (await this._idbGet(dbKey)) {
            throw new Error(`Database '${dbName}' already exists`);
        }

        await this._idbSet(dbKey, {
            tables: {},
            metadata: {
                created: new Date().toISOString(),
                lastModified: new Date().toISOString(),
                version: '1.0',
                lastAppliedHash: null // Track the last applied sync log entry hash
            }
        });

        return {
            message: `Database '${dbName}' created successfully`,
            databaseName: dbName,
            result: []
        };
    }

    // List all databases
    async listDatabases() {
        const store = await this._getStore();
        const keys = await new Promise((resolve, reject) => {
            const req = store.getAllKeys();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });

        const databases = [];
        keys.forEach(key => {
            if (key.startsWith('CongoDB_')) {
                databases.push(key.replace('CongoDB_', ''));
            }
        });
        return databases;
    }

    // Get specific database data
    async getDatabaseData(dbName) {
        const dbKey = `CongoDB_${dbName}`;
        const dbData = await this._idbGet(dbKey);
        if (!dbData) {
            throw new Error(`Database '${dbName}' does not exist`);
        }
        return dbData;
    }

    // ========== REAL-TIME FILE SYNC FUNCTIONALITY ==========

    // Enable real-time synchronization with a provided file handle
    // STRICT APPEND-ONLY IMPLEMENTATION (Issue 2.1)
    // - No JSON.parse of existing file (O(1) startup)
    // - No table comparison
    // - Enforces header presence
    async enableRealTimeSync(fileHandle, enableEncryption = false) {
        try {
            if (!fileHandle) throw new Error('File handle is required');

            // Generate encryption key if requested
            if (enableEncryption) {
                this.encryptionKey = await crypto.subtle.generateKey(
                    {
                        name: "AES-GCM",
                        length: 256
                    },
                    true,
                    ["encrypt", "decrypt"]
                );
            } else {
                this.encryptionKey = null;
            }

            const file = await fileHandle.getFile();
            const fileSize = file.size;

            // 1. Initialize empty file with strict header
            if (fileSize === 0) {
                const writable = await fileHandle.createWritable();
                const header = {
                    _header: true,
                    version: '1.1',
                    database: this.dbName,
                    mode: 'append-only',
                    encrypted: !!this.encryptionKey,
                    created: new Date().toISOString()
                };
                // await writable.write(JSON.stringify(header) + '\n');
                // Protocol Compliance: Leading space ensures headerHash is parsed as an empty string ("") as expected by consumeSyncLog.
                await writable.write(` ${JSON.stringify(header)}\n`);
                await writable.close();

                // [NEW] Bootstrap: Sync current in-memory DB to the new file
                this.currentFileHandle = fileHandle; // Set handle temporarily for append
                this.syncEnabled = true; // Enable write access
                await this._bootstrapSyncFile();

                // [FIX] Advance cursor to end of bootstrap
                // Bootstrap creates history. We must mark it as applied to avoid re-replay.
                const fullFile = await fileHandle.getFile();
                const fullText = await fullFile.text();
                // [FIX] Use trimEnd() to preserve header leading space
                const lines = fullText.split('\n')
                    .map(line => line.trimEnd())
                    .filter(line => line !== '');

                if (lines.length > 0) {
                    const lastLine = lines[lines.length - 1];
                    const lastHash = await this._hashLine(lastLine);

                    const db = await this.getDB();
                    db.metadata.lastAppliedHash = lastHash;
                    await this.saveDB(db);
                }
            }
            // 2. Validate existing file (Signature check only, NO PARSING)
            // 2. Validate existing file (Signature check only, NO PARSING)
            else {
                // Read first 2KB to check for forbidden legacy signatures
                // Forbidden: "tables", "full_export" (Snapshots)
                const chunk = file.slice(0, 2048);
                const text = await chunk.text();

                if (text.includes('"tables"') || text.includes('full_export')) {
                    throw new Error('Invalid sync file format. File contains legacy snapshots. Please use a fresh, empty file for append-only sync.');
                }

                // [FIX] Enforce 1:1 Sync File <-> Database Mapping
                // Parse header to check database name authority
                const lines = text.split('\n').map(l => l.trimEnd()).filter(l => l !== '');
                if (lines.length > 0) {
                    const firstLine = lines[0];
                    const headerParts = firstLine.indexOf(' ');
                    if (headerParts !== -1) {
                        const headerJson = firstLine.substring(headerParts + 1);
                        try {
                            const header = JSON.parse(headerJson);
                            // STRICT CHECK: Sync file DB must match active DB
                            if (header.database && header.database !== this.dbName) {
                                throw new Error(`Sync file belongs to database '${header.database}', but you are in '${this.dbName}'. Please switch databases or select the correct file.`);
                            }
                        } catch (e) {
                            // JSON parse error (header might be corrupt or encrypted?)
                            // proceed to consumeSyncLog which will handle full validation
                        }
                    }
                }

                // [FIX] Ensure local database exists before replay (Auto-Create)
                // If this is a fresh browser instance opening an existing sync file,
                // the local DB might not exist yet.
                await this.initDB();

                // [NEW] REPLAY LOGIC INTEGRATION
                // A) Read lastAppliedHash from IndexedDB metadata
                const db = await this.getDB();
                const lastAppliedHash = db.metadata.lastAppliedHash || null;

                // B) Disable sync writes BEFORE replay (Safety)
                this.syncEnabled = false;

                try {
                    // C) Call consumeSyncLog with cursor
                    // This handles Case A (Full), Case B (Incremental), and Case C (Divergence)
                    // consumeSyncLog saves the replayed state to IndexedDB.
                    const replayResult = await this.consumeSyncLog(fileHandle, lastAppliedHash);

                    // [FIX] Re-fetch DB to get the fresh state (populated by replay)
                    // The 'db' variable from step A is STALE and empty! Saving it would wipe the data.
                    const freshDB = await this.getDB();

                    // D) Persist returned lastSeenHash into metadata
                    freshDB.metadata.lastAppliedHash = replayResult.lastSeenHash;
                    await this.saveDB(freshDB);

                    // E) Sync resumes normally below...
                } catch (replayError) {
                    // 3. Error handling: If consumeSyncLog throws, ensure sync remains disabled
                    this.syncEnabled = false;
                    this.currentFileHandle = null;
                    throw replayError; // Propagate error (Cases C, etc.)
                }
            }

            this.currentFileHandle = fileHandle;
            this.syncEnabled = true;

            // After enabling sync, attempt to flush any queued operations
            this.flushPendingOps();

            // Persist handle metadata for page reload
            try {
                const meta = {
                    name: fileHandle.name,
                    mode: 'append-only',
                    encrypted: !!this.encryptionKey,
                    dbName: this.dbName,
                    lastSync: new Date().toISOString()
                };
                localStorage.setItem('congo_sync_meta', JSON.stringify(meta));
            } catch (e) {
                console.warn('Failed to save sync metadata to localStorage:', e);
            }

            return {
                success: true,
                message: `Real-time append-only sync enabled: ${fileHandle.name}`,
                fileName: fileHandle.name,
                mode: 'append-only',
                encryption: !!this.encryptionKey
            };

        } catch (error) {
            // Graceful degradation: if the user revokes permission or any FS error occurs
            if (error.name === 'AbortError' || error.name === 'NotAllowedError') {
                this.syncEnabled = false;
                this.currentFileHandle = null;
                this.showToast('Real‑time sync disabled: file permission revoked or cancelled.', 'warning');
                return { success: false, message: error.message };
            }
            // Unexpected error – rethrow after notifying the user
            this.showToast(`Sync error: ${error.message}`, 'error');
            throw error;
        }
    }

    // Stop real-time synchronization
    stopSync() {
        this.currentFileHandle = null;
        this.syncEnabled = false;
        this.encryptionKey = null;
        localStorage.removeItem('congo_sync_meta');
        return {
            success: true,
            message: 'Real-time file sync stopped'
        };
    }

    // [New] Check for previous sync session (for UI prompt)
    getPreviousSyncSession() {
        try {
            const meta = localStorage.getItem('congo_sync_meta');
            return meta ? JSON.parse(meta) : null;
        } catch (e) {
            return null;
        }
    }

    // [New] Inspect Sync File Metadata (Safe Read-Only)
    // Reads header without enabling sync or replay
    async inspectSyncFile(fileHandle) {
        if (!fileHandle) throw new Error('File handle is required');

        const file = await fileHandle.getFile();
        // Read only first 2KB is enough for header
        const chunk = file.slice(0, 2048);
        const text = await chunk.text();

        // Use safe split logic
        const lines = text.split('\n').map(l => l.trimEnd()).filter(l => l !== '');

        if (lines.length === 0) throw new Error('File is empty');

        const firstLine = lines[0];
        const headerParts = firstLine.indexOf(' ');

        if (headerParts === -1) throw new Error('Invalid sync file format (No header prefix)');

        const headerJson = firstLine.substring(headerParts + 1);
        try {
            const header = JSON.parse(headerJson);

            if (!header._header || !header.database) {
                throw new Error('File is not a valid CongoDB sync logs');
            }

            return {
                database: header.database,
                version: header.version,
                mode: header.mode,
                created: header.created
            };
        } catch (e) {
            throw new Error('Failed to parse sync file header: ' + e.message);
        }
    }

    // Get sync status
    getSyncStatus() {
        return {
            enabled: this.syncEnabled,
            fileName: this.currentFileHandle ? this.currentFileHandle.name : null,
            database: this.dbName
        };
    }

    // [NEW] Helper to append operations to the file (NDJSON format)
    // STRICT APPEND-ONLY:
    // - keepExistingData: true
    // - Seeks to end
    // - Writes newline-delimited records
    // - Supports Batch Operations (Array of records)
    async _appendOperationsToFile(operations) {
        if (!this.currentFileHandle) return;

        try {
            // Normalize to array
            const recordList = Array.isArray(operations) ? operations : [operations];
            if (recordList.length === 0) return;

            // Create a writable stream to the file
            // keepExistingData: true is crucial for append operations
            const writable = await this.currentFileHandle.createWritable({ keepExistingData: true });

            // Get current file size to know where to append
            const file = await this.currentFileHandle.getFile();
            const fileSize = file.size;

            // Double-check header if empty (redundant safety but good)
            if (fileSize === 0) {
                const header = {
                    _header: true,
                    version: '1.1',
                    database: this.dbName,
                    mode: 'append-only',
                    created: new Date().toISOString()
                };
                await writable.write(`${''} ${JSON.stringify(header)}\n`);
            } else {
                // Seek to the end of the file
                await writable.seek(fileSize);
            }

            // Get initial hash from file once
            let prevHash = '';
            if (fileSize > 0) {
                // Read entire file to get last line (could be optimized)
                const fullFile = await this.currentFileHandle.getFile();
                const fullText = await fullFile.text();
                // [FIX] Use trimEnd() to preserve header leading space
                const lines = fullText.split('\n')
                    .map(line => line.trimEnd())
                    .filter(line => line !== '');

                const lastLine = lines[lines.length - 1];
                prevHash = await this._hashLine(lastLine);
            }

            // Construct huge string for batch write
            // Compute hash chain in memory for the batch
            let batchBuffer = '';
            for (const record of recordList) {
                // Encryption Step
                let payload = JSON.stringify(record);
                if (this.encryptionKey) {
                    const encrypted = await this._encryptData(record);
                    payload = JSON.stringify({ e: true, ...encrypted });
                }

                // [FIX] Hash the content WITHOUT the newline to match consumeSyncLog behavior
                const lineContent = `${prevHash} ${payload}`;
                batchBuffer += lineContent + '\n';

                // Update prevHash for next item in batch using the content we just made (no \n)
                prevHash = await this._hashLine(lineContent);
            }

            await writable.write(batchBuffer);
            await writable.close();

        } catch (error) {
            console.error('Failed to append operations to sync file:', error);

            // Queue operations for later retry
            const recordList = Array.isArray(operations) ? operations : [operations];
            this.pendingOps.push(...recordList);

            this.showToast('Sync write failed – operations queued for retry.', 'warning');
            // Do not throw to keep UI responsive
        }
    }

    // [New] Encryption Helper
    // Returns { iv, d } where iv and d are hex strings
    async _encryptData(data) {
        if (!this.encryptionKey) return null;
        const encoded = new TextEncoder().encode(JSON.stringify(data));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encryptedConfig = await crypto.subtle.encrypt(
            {
                name: "AES-GCM",
                iv: iv
            },
            this.encryptionKey,
            encoded
        );

        return {
            iv: Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join(''),
            d: Array.from(new Uint8Array(encryptedConfig)).map(b => b.toString(16).padStart(2, '0')).join('')
        };
    }

    // [New] Decryption Helper
    // Expects { iv, d } hex strings
    async _decryptData(encryptedObj) {
        if (!this.encryptionKey) throw new Error('No encryption key available to decrypt log line');

        const iv = new Uint8Array(encryptedObj.iv.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
        const ciphertext = new Uint8Array(encryptedObj.d.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));

        const decryptedBuffer = await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: iv
            },
            this.encryptionKey,
            ciphertext
        );

        const decoded = new TextDecoder().decode(decryptedBuffer);
        return JSON.parse(decoded);
    }

    // Compute SHA-256 hash of a line (hex string)
    // [FIX] Canonical Byte Hashing (SHA-256)
    // Hashes ONLY the payload bytes (after the first space) to ensure cross-browser stability.
    // Input line format: "<prevHash><space><payload>"
    async _hashLine(line) {
        const spaceIndex = line.indexOf(' ');
        if (spaceIndex === -1) {
            throw new Error('Invalid log line format for hashing');
        }

        const payload = line.slice(spaceIndex + 1); // EXACT bytes
        const encoder = new TextEncoder(); // UTF-8 canonical encoding
        const data = encoder.encode(payload);

        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hashBuffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }
    // Flush any pending operations that previously failed to write
    async flushPendingOps() {
        if (!this.syncEnabled || !this.currentFileHandle) return;
        const ops = [...this.pendingOps];
        this.pendingOps = [];

        // Try to write all pending ops in one batch
        if (ops.length > 0) {
            await this._appendOperationsToFile(ops);
        }
    }

    // [NEW] Bootstrap Sync File
    // Exports current in-memory DB state as a series of INSERT operations
    // to the sync file. Used when initializing a fresh sync file.
    async _bootstrapSyncFile() {
        const db = await this.getDB();
        const tables = Object.keys(db.tables);

        for (const tableName of tables) {
            const tableData = db.tables[tableName].data;
            if (tableData.length === 0) continue;

            // Batch inserts in chunks of 50
            const chunkSize = 50;
            for (let i = 0; i < tableData.length; i += chunkSize) {
                const chunk = tableData.slice(i, i + chunkSize);
                // Call appendOperations directly
                // We construct the operation record here
                const operations = chunk.map(row => ({
                    timestamp: new Date().toISOString(),
                    table: tableName,
                    operation: 'INSERT',
                    data: row,
                    database: this.dbName
                }));

                await this._appendOperationsToFile(operations);
            }
        }
        this.showToast('Initial sync completed: Database exported to sync file.', 'success');
    }

    // [NEW] Consume and Replay Sync Log
    // Reconstructs the database state by replaying an append-only log file.
    // Validates headers and hash integrity chains.
    async consumeSyncLog(fileHandle, lastAppliedHash = null) {
        if (!fileHandle) throw new Error('File handle is required');

        try {
            const file = await fileHandle.getFile();
            const text = await file.text();

            // 1. Split into lines (filter empty lines)
            // [FIX] Trim line endings (CR/LF correctness) and skip empty lines
            // MUST use trimEnd() to preserve the leading space of the header line!
            const lines = text.split('\n')
                .map(line => line.trimEnd())
                .filter(line => line !== '');

            if (lines.length === 0) {
                throw new Error('Sync file is empty');
            }

            // 2. Validate Header (First line)
            // Header line format: " <JSON>" (Empty hash prefix)
            const firstLine = lines[0];
            const headerParts = firstLine.indexOf(' ');
            if (headerParts === -1) throw new Error('Invalid header line format');

            const headerHash = firstLine.substring(0, headerParts);
            const headerJson = firstLine.substring(headerParts + 1);

            if (headerHash !== '') throw new Error('Invalid header hash (expected empty)');

            let header;
            try {
                header = JSON.parse(headerJson);
            } catch (e) {
                throw new Error('Header JSON parse failed');
            }

            if (!header._header || header.version !== '1.1') {
                throw new Error('Unsupported sync file version or format');
            }

            // 3. Verify Integrity and Parse Operations
            const operations = [];
            let prevHash = await this._hashLine(firstLine); // Hash of the valid header line

            // [FIX 3] Correct cursor matching logic
            // The header hash must NEVER satisfy the cursor condition
            // lastAppliedHash is compared ONLY against hashes of actual operation lines
            let foundCursor = (lastAppliedHash === null);
            let lastSeenHash = prevHash;

            // REMOVED: if (!foundCursor && lastAppliedHash === lastSeenHash) { foundCursor = true; }

            for (let i = 1; i < lines.length; i++) {
                const line = lines[i];
                const splitIdx = line.indexOf(' ');
                if (splitIdx === -1) throw new Error(`Invalid format at line ${i + 1}`);

                const storedPrevHash = line.substring(0, splitIdx);
                const contentJson = line.substring(splitIdx + 1);

                // Integrity Check
                if (storedPrevHash !== prevHash) {
                    throw new Error(`Integrity check failed at line ${i + 1}. Log has been tampered with.`);
                }

                // Compute hash for THIS line to track cursor and chain
                const currentLineHash = await this._hashLine(line);

                // Replay Logic: Skip applied entries
                if (!foundCursor) {
                    if (currentLineHash === lastAppliedHash) {
                        foundCursor = true;
                    }
                    // Advance chain but do NOT apply
                    prevHash = currentLineHash;
                    lastSeenHash = currentLineHash;
                    continue;
                }

                // If we found the cursor (or starting from null), verify and collect op
                try {
                    let opRecord = JSON.parse(contentJson);

                    // Decryption Step
                    if (opRecord.e === true && opRecord.iv && opRecord.d) {
                        if (!this.encryptionKey) {
                            throw new Error(`Line ${i + 1} is encrypted but no key is available.`);
                        }
                        opRecord = await this._decryptData(opRecord);
                    }

                    operations.push(opRecord);
                } catch (e) {
                    throw new Error(`Corrupt or undecryptable data at line ${i + 1}: ${e.message}`);
                }

                // Compute hash for next iteration
                prevHash = currentLineHash;
                lastSeenHash = currentLineHash;
            }

            // Divergence Detection (Case C)
            if (lastAppliedHash !== null && !foundCursor) {
                throw new Error("Local database history does not match sync file");
            }

            // [FIX 1] Reset DB BEFORE replay in Case A
            // Do NOT reset after parsing or mid-replay (Wait, we are after parsing here, but "Parsing logic" meant the loop above)
            // But the requirement effectively means "Before applying changes to the DB object"
            if (lastAppliedHash === null) {
                await this._resetDatabase();
            }

            // Obtain fresh DB reference
            const db = await this.getDB();

            // 5. Replay Operations
            for (const op of operations) {
                this._applyOperationInMemory(db, op);
            }

            // 6. Save Final State
            await this.saveDB(db);

            // [FIX 2] Remove sync state mutation from consumeSyncLog
            // REMOVED: this.currentFileHandle = fileHandle;
            // REMOVED: this.syncEnabled = true;

            this.showToast(`Database reconstructed from ${operations.length} operations.`, 'info');

            return {
                success: true,
                message: 'Sync log consumed successfully',
                operationsReplayed: operations.length,
                lastSeenHash: lastSeenHash // Return to caller for metadata update
            };

        } catch (error) {
            console.error('Sync Log Consumption Error:', error);
            this.showToast(`Sync consumption failed: ${error.message}`, 'error');
            this.syncEnabled = false;
            this.currentFileHandle = null;
            throw error;
        }
    }

    // Helper: Reset database to empty state
    async _resetDatabase() {
        const dbKey = `CongoDB_${this.dbName}`;
        const emptyDB = {
            tables: {},
            metadata: {
                created: new Date().toISOString(),
                lastModified: new Date().toISOString(),
                version: '1.0',
                source: 'sync_log_reconstruction',
                lastAppliedHash: null // Track the last applied sync log entry hash
            }
        };
        await this._idbSet(dbKey, emptyDB);
    }

    // Helper: Apply single operation to in-memory DB object
    _applyOperationInMemory(db, record) {
        const { table, operation, data } = record;

        // Ensure table exists (auto-create if missing for simplicity, or strict check?)
        // For reconstruction, we assume create_table might not be explicit in the log 
        // if we only logged data ops. But if we logged DDL, we'd handle it.
        // Assuming implicit table creation for now to match loose schema nature.
        if (!db.tables[table]) {
            db.tables[table] = {
                columns: {}, // Schema might be missing if only data ops logged
                data: [],
                indexes: {},
                metadata: { created: new Date().toISOString() }
            };
            // Infer columns from data if possible
            if (data) {
                Object.keys(data).forEach(k => {
                    db.tables[table].columns[k] = { type: 'TEXT' };
                });
            }
        }

        const tableObj = db.tables[table];

        switch (operation) {
            case 'INSERT':
                if (Array.isArray(data)) {
                    // Bulk insert
                    data.forEach(row => tableObj.data.push(row));
                } else {
                    tableObj.data.push(data);
                }
                break;
            case 'UPDATE':
                // The sync log for UPDATEs contains { oldData: ..., newData: ... }
                // We want to apply the newData.
                const updateRow = (data.newData) ? data.newData : data;

                if (updateRow.id) {
                    const idx = tableObj.data.findIndex(r => r.id === updateRow.id);
                    if (idx !== -1) {
                        // newData is the full row state
                        tableObj.data[idx] = updateRow;
                    }
                }
                break;
            case 'DELETE':
                if (data.id) {
                    tableObj.data = tableObj.data.filter(r => r.id !== data.id);
                }
                break;
            case 'CUSTOM':
                // Custom operations are not applied to the LocalSQL standard tables by default.
                // They can be used for application-specific events or external sync triggers. // CongoDB
                console.log(`[Sync Replay] Custom operation encountered:`, data);
                // Future: Emit an event or call a registered handler
                break;
            default:
                console.warn(`Unknown operation skipped: ${operation}`);
        }
    }

    // Simple UI toast placeholder – replace with your UI framework's toast implementation
    showToast(message, severity = 'info') {
        // severity can be 'info', 'warning', 'error'
        console.log(`[${severity.toUpperCase()}] ${message}`);
        // In a real app you would call something like: UI.toast(message, {type: severity});
    }

    // Append data to sync file in real-time
    // DELEGATION ONLY: No logic allowed here except record construction.
    async appendToSyncFile(tableName, operation, data) {
        if (!this.syncEnabled || !this.currentFileHandle) {
            return;
        }

        try {
            // Construct the operation record (Optimized: No full DB read)
            const operationRecord = {
                timestamp: new Date().toISOString(),
                table: tableName,
                operation: operation, // Can be INSERT, UPDATE, DELETE, or CUSTOM
                data: data,
                database: this.dbName
            };

            // Delegate to the append helper
            await this._appendOperationsToFile(operationRecord);

            console.log(`Data appended to file (fast-path): ${operation} on ${tableName}`);

        } catch (error) {
            console.error('Error in appendToSyncFile:', error);
            // Don't throw error to avoid breaking main operations
        }
    }

    // Export current database state to sync file
    // LOCKED DOWN: Exporting to the active sync file is FORBIDDEN.
    // Snapshots and Append Logs must be separate files.
    // Export current database state to sync file
    // LOCKED DOWN: Unconditionally disabled for real-time sync.
    // Use a separate export mechanism (e.g. getDatabaseExcelBlob).
    async exportFullStateToSyncFile() {
        throw new Error('Full export is disabled for real-time sync. Use a separate export file.');
    }


    // ========== FILE SYSTEM FUNCTIONALITY ==========

    // Generate Excel Blob for database export
    async getDatabaseExcelBlob(dbName, onProgress) {
        try {
            if (!dbName) {
                throw new Error('Database name is required');
            }

            const dbData = await this.getDatabaseData(dbName);
            const tables = dbData.tables;

            // Check if XLSX library is available
            if (typeof XLSX === 'undefined') {
                throw new Error('Excel export requires XLSX library. Please include xlsx.full.min.js');
            }

            // Create workbook
            const wb = XLSX.utils.book_new();

            // Create DDL Sheet (First Sheet)
            const tableNames = Object.keys(tables);
            const ddlData = tableNames.map(tableName => {
                const table = tables[tableName];
                let ddl = `CREATE TABLE ${tableName} (`;
                const colDefs = Object.entries(table.columns).map(([colName, colDef]) => {
                    let def = `${colName} ${colDef.type || 'TEXT'}`;
                    if (colDef.primaryKey) def += ' PRIMARY KEY';
                    if (colDef.autoIncrement) def += ' AUTO_INCREMENT';
                    if (colDef.notNull) def += ' NOT NULL';
                    if (colDef.unique) def += ' UNIQUE';
                    if (colDef.defaultValue !== null && colDef.defaultValue !== undefined) {
                        def += ` DEFAULT '${colDef.defaultValue}'`;
                    }
                    return def;
                });
                ddl += colDefs.join(', ') + ')';
                return { Table: tableName, DDL: ddl };
            });

            const wsDDL = XLSX.utils.json_to_sheet(ddlData);
            wsDDL['!cols'] = [{ wch: 30 }, { wch: 100 }];
            XLSX.utils.book_append_sheet(wb, wsDDL, "CONGO_DDL");

            // Add each table as a separate sheet
            for (let i = 0; i < tableNames.length; i++) {
                const tableName = tableNames[i];
                const tableData = tables[tableName].data;

                if (onProgress) {
                    onProgress(`Processing table '${tableName}' (${i + 1}/${tableNames.length})...`);
                    // Yield to UI
                    await new Promise(resolve => setTimeout(resolve, 0));
                }

                if (tableData && tableData.length > 0) {
                    let ws;
                    // Chunk processing for large tables (> 5000 rows)
                    if (tableData.length > 5000) {
                        // Create sheet with first chunk including headers
                        const chunkSize = 5000;
                        ws = XLSX.utils.json_to_sheet(tableData.slice(0, chunkSize));

                        for (let j = chunkSize; j < tableData.length; j += chunkSize) {
                            const chunk = tableData.slice(j, j + chunkSize);
                            XLSX.utils.sheet_add_json(ws, chunk, { origin: -1, skipHeader: true });

                            if (onProgress && j % 20000 === 0) {
                                onProgress(`Processing '${tableName}': ${Math.round((j / tableData.length) * 100)}%`);
                                await new Promise(resolve => setTimeout(resolve, 0));
                            }
                        }
                    } else {
                        ws = XLSX.utils.json_to_sheet(tableData);
                    }
                    XLSX.utils.book_append_sheet(wb, ws, tableName.substring(0, 31)); // Sheet name max 31 chars
                } else {
                    // Create empty sheet for empty tables
                    const ws = XLSX.utils.json_to_sheet([{ message: 'Table is empty' }]);
                    XLSX.utils.book_append_sheet(wb, ws, tableName.substring(0, 31));
                }
            }

            if (onProgress) {
                onProgress('Generating Excel file (this may take a few seconds)...');
                await new Promise(resolve => setTimeout(resolve, 50));
            }

            const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([excelBuffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            });

            return {
                success: true,
                blob: blob,
                message: `Database '${dbName}' prepared for export with ${Object.keys(tables).length} tables`,
                fileName: `${dbName}_database.xlsx`,
                databaseName: dbName,
                tableCount: Object.keys(tables).length
            };
        } catch (error) {
            throw error;
        }
    }

    // Get CSV content for a table
    async getTableCSVContent(tableName) {
        try {
            const dbData = await this.getDB();

            if (!dbData.tables[tableName]) {
                throw new Error(`Table '${tableName}' does not exist`);
            }

            const tableData = dbData.tables[tableName].data;

            if (!tableData || tableData.length === 0) {
                throw new Error(`Table '${tableName}' is empty`);
            }

            // Convert to CSV
            const headers = Object.keys(tableData[0]);
            const csvRows = [];

            // Add headers
            csvRows.push(headers.join(','));

            // Add data rows
            tableData.forEach(row => {
                const values = headers.map(header => {
                    const value = row[header];
                    // Handle special characters, commas, and newlines
                    if (value === null || value === undefined) return '';
                    let stringValue = String(value);
                    // Escape quotes and handle special characters
                    stringValue = stringValue.replace(/"/g, '""');
                    // If value contains commas, quotes, or newlines, wrap in quotes
                    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n') || stringValue.includes('\r')) {
                        return `"${stringValue}"`;
                    }
                    return stringValue;
                });
                csvRows.push(values.join(','));
            });

            const csvContent = csvRows.join('\n');

            return {
                success: true,
                content: csvContent,
                message: `Table '${tableName}' prepared for export`,
                fileName: `${tableName}_data.csv`,
                rowCount: tableData.length
            };
        } catch (error) {
            throw error;
        }
    }

    // Import database from file object
    async importDatabase(file, dbNameOverride) {
        try {
            const fileName = file.name;
            let dbData;

            // Check if SQL file or .db (assuming text dump)
            if (fileName.match(/\.(sql|db)$/i)) {
                const fileContent = await file.text();

                // Guard against binary SQLite files
                if (fileContent.startsWith('SQLite format 3')) {
                    throw new Error('Binary SQLite (.db) files are not supported directly. Please export your database as an SQL Dump (text format).');
                }

                dbData = await this.parseSQLDump(fileContent);
            }
            // Check if Excel file
            else if (fileName.match(/\.(xlsx|xls|xlsm|xlx|csv)$/i)) {
                const arrayBuffer = await file.arrayBuffer();
                const wb = XLSX.read(arrayBuffer, { type: 'array' });

                dbData = {
                    tables: {},
                    metadata: {
                        created: new Date().toISOString(),
                        lastModified: new Date().toISOString(),
                        version: '1.0',
                        source: 'excel_import'
                    }
                };

                wb.SheetNames.forEach(sheetName => {
                    // Skip the DDL structure sheet
                    if (sheetName === '_DDL_STRUCTURE') return;

                    const ws = wb.Sheets[sheetName];
                    const jsonData = XLSX.utils.sheet_to_json(ws);

                    if (jsonData.length > 0) {
                        // Infer columns from first row
                        const columns = {};
                        Object.keys(jsonData[0]).forEach(key => {
                            columns[key] = { type: 'TEXT', primaryKey: false, notNull: false, unique: false, defaultValue: null };
                        });

                        dbData.tables[sheetName] = {
                            columns: columns,
                            data: jsonData,
                            indexes: {},
                            metadata: {
                                created: new Date().toISOString(),
                                rowCount: jsonData.length
                            }
                        };
                    }
                });
            } else {
                // Assume JSON
                const fileContent = await file.text();
                dbData = JSON.parse(fileContent);
            }

            // Extract database name from filename or use a default
            let dbName = dbNameOverride || fileName.replace(/_database\.(json|xlsx|xls|xlsm|xlx|csv|sql|db)$/i, '').replace(/\.(json|xlsx|xls|xlsm|xlx|csv|sql|db)$/i, '').replace('_database', '');

            // Validate database structure
            if (!dbData.tables || !dbData.metadata) {
                throw new Error('Invalid database file format');
            }

            // Note: Overwriting check should be done by UI before calling this, or we overwrite by default here.
            // This method assumes permission to write to dbName.

            // Save to localStorage
            await this._idbSet(`CongoDB_${dbName}`, dbData);

            return {
                success: true,
                message: `Database imported successfully as '${dbName}'`,
                databaseName: dbName,
                tables: Object.keys(dbData.tables)
            };
        } catch (error) {
            throw error;
        }
    }

    // Get Backup Excel Blob
    async backupAllDatabasesToBlob() {
        try {
            const databases = await this.listDatabases();

            // Check if XLSX library is available
            if (typeof XLSX === 'undefined') {
                throw new Error('Excel export requires XLSX library. Please include xlsx.full.min.js');
            }

            // Create workbook
            const wb = XLSX.utils.book_new();

            let totalTables = 0;

            // Add each database and its tables as separate sheets
            for (const dbName of databases) {
                const dbData = await this.getDatabaseData(dbName);
                const tables = dbData.tables;

                Object.keys(tables).forEach(tableName => {
                    const tableData = tables[tableName].data;
                    const sheetName = `${dbName}_${tableName}`.substring(0, 31); // Sheet name max 31 chars

                    if (tableData && tableData.length > 0) {
                        const ws = XLSX.utils.json_to_sheet(tableData);
                        XLSX.utils.book_append_sheet(wb, ws, sheetName);
                        totalTables++;
                    } else {
                        // Create empty sheet for empty tables
                        const ws = XLSX.utils.json_to_sheet([{ message: 'Table is empty' }]);
                        XLSX.utils.book_append_sheet(wb, ws, sheetName);
                        totalTables++;
                    }
                });
            }

            const fileName = `CongoDB_backup_${new Date().toISOString().split('T')[0]}.xlsx`;

            const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([excelBuffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            });

            return {
                success: true,
                blob: blob,
                message: `Backup prepared successfully`,
                fileName: fileName,
                databaseCount: databases.length,
                tableCount: totalTables
            };
        } catch (error) {
            throw error;
        }
    }

    // Restore from backup file with conflict callback
    async restoreFromBackupFile(file, onConflict) {
        try {
            const fileContent = await file.text();
            let backupData;

            // Check if it's Excel file
            if (file.name.endsWith('.xlsx')) {
                // Handle Excel backup
                const arrayBuffer = await file.arrayBuffer();
                const wb = XLSX.read(arrayBuffer, { type: 'array' });
                backupData = { databases: {} };

                // Process each sheet
                wb.SheetNames.forEach(sheetName => {
                    const ws = wb.Sheets[sheetName];
                    const jsonData = XLSX.utils.sheet_to_json(ws);

                    // Extract database and table name from sheet name
                    const [dbName, tableName] = sheetName.split('_');

                    if (!backupData.databases[dbName]) {
                        backupData.databases[dbName] = {
                            tables: {},
                            metadata: {
                                created: new Date().toISOString(),
                                lastModified: new Date().toISOString(),
                                version: '1.0'
                            }
                        };
                    }

                    backupData.databases[dbName].tables[tableName] = {
                        columns: jsonData.length > 0 ? Object.keys(jsonData[0]).reduce((acc, key) => {
                            acc[key] = { type: 'TEXT', primaryKey: false, notNull: false, unique: false, defaultValue: null };
                            return acc;
                        }, {}) : {},
                        data: jsonData,
                        indexes: {},
                        metadata: {
                            created: new Date().toISOString(),
                            rowCount: jsonData.length
                        }
                    };
                });
            } else {
                // Handle JSON backup
                backupData = JSON.parse(fileContent);
            }

            // Validate backup structure
            if (!backupData.databases) {
                throw new Error('Invalid backup file format');
            }

            let restoredCount = 0;
            const restoredDatabases = [];

            // Restore each database
            for (const [dbName, dbData] of Object.entries(backupData.databases)) {
                const dbKey = `CongoDB_${dbName}`;

                // Check if database already exists
                if (await this._idbGet(dbKey)) {
                    if (onConflict) {
                        const shouldOverwrite = await onConflict(dbName);
                        if (!shouldOverwrite) continue;
                    }
                }

                await this._idbSet(dbKey, dbData);
                restoredCount++;
                restoredDatabases.push(dbName);
            }

            return {
                success: true,
                message: `Restored ${restoredCount} databases from backup`,
                restoredDatabases: restoredDatabases,
                totalFound: Object.keys(backupData.databases).length
            };
        } catch (error) {
            throw error;
        }
    }

    // Get CSV content for results
    async getResultsCSVContent(results, tableName) {
        try {
            if (!results || results.length === 0) {
                throw new Error('No results to export');
            }

            // Convert results to CSV
            const headers = Object.keys(results[0]);
            const csvRows = [];

            // Add headers
            csvRows.push(headers.join(','));

            // Add data rows
            for (const row of results) {
                const values = headers.map(header => {
                    const value = row[header];
                    // Handle special characters and commas
                    if (value === null || value === undefined) return '';
                    let stringValue = String(value);
                    stringValue = stringValue.replace(/"/g, '""');
                    // If value contains commas, quotes, or newlines, wrap in quotes
                    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n') || stringValue.includes('\r')) {
                        return `"${stringValue}"`;
                    }
                    return stringValue;
                });
                csvRows.push(values.join(','));
            }

            const csvContent = csvRows.join('\n');

            const fileName = `${tableName || 'results'}_${new Date().toISOString().split('T')[0]}.csv`;

            return {
                success: true,
                content: csvContent,
                message: `Results prepared for export`,
                fileName: fileName,
                rowCount: results.length
            };
        } catch (error) {
            throw error;
        }
    }

    // Helper to get sheet names from Excel file
    async getExcelSheetNames(file) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const wb = XLSX.read(arrayBuffer, { type: 'array' });
            return wb.SheetNames;
        } catch (error) {
            throw new Error('Failed to read Excel file: ' + error.message);
        }
    }

    // Import table from Excel file
    async importTableFromExcelFile(file, sheetName, tableName, overwrite) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const wb = XLSX.read(arrayBuffer, { type: 'array' });
            const ws = wb.Sheets[sheetName];
            if (!ws) throw new Error(`Sheet '${sheetName}' not found`);

            const jsonData = XLSX.utils.sheet_to_json(ws);

            if (jsonData.length === 0) {
                throw new Error('Sheet is empty');
            }

            // Create table structure
            const db = await this.getDB();
            if (db.tables[tableName]) {
                if (!overwrite) {
                    throw new Error(`Table '${tableName}' already exists`);
                }
            }

            // Create columns from headers
            const headers = Object.keys(jsonData[0]);
            const columns = {};
            headers.forEach(header => {
                columns[header] = {
                    type: 'TEXT',
                    primaryKey: false,
                    notNull: false,
                    unique: false,
                    defaultValue: null
                };
            });

            // Save table
            db.tables[tableName] = {
                columns: columns,
                data: jsonData,
                indexes: {},
                metadata: {
                    created: new Date().toISOString(),
                    rowCount: jsonData.length
                }
            };

            await this.saveDB(db);

            return {
                success: true,
                message: `Table '${tableName}' imported successfully from Excel with ${jsonData.length} rows`,
                tableName: tableName,
                rowCount: jsonData.length
            };
        } catch (error) {
            throw error;
        }
    }

    // Import table from CSV file
    async importTableFromCSVFile(file, tableName, overwrite) {
        try {
            const csvContent = await file.text();

            // Parse CSV data
            const lines = csvContent.split('\n').filter(line => line.trim());
            if (lines.length === 0) {
                throw new Error('CSV file is empty');
            }

            const headers = lines[0].split(',').map(h => h.trim());
            const tableData = [];

            for (let i = 1; i < lines.length; i++) {
                // Yield to main thread every 500 rows to prevent freezing
                if (i % 500 === 0) await new Promise(resolve => setTimeout(resolve, 0));

                const values = lines[i].split(',').map(v => v.trim().replace(/^"(.*)"$/, '$1'));
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index] || '';
                });
                tableData.push(row);
            }

            // Create table structure
            const db = await this.getDB();
            if (db.tables[tableName]) {
                if (!overwrite) {
                    throw new Error(`Table '${tableName}' already exists`);
                }
            }

            // Create columns from headers
            const columns = {};
            headers.forEach(header => {
                columns[header] = {
                    type: 'TEXT',
                    primaryKey: false,
                    notNull: false,
                    unique: false,
                    defaultValue: null
                };
            });

            // Save table
            db.tables[tableName] = {
                columns: columns,
                data: tableData,
                indexes: {},
                metadata: {
                    created: new Date().toISOString(),
                    rowCount: tableData.length
                }
            };

            await this.saveDB(db);

            return {
                success: true,
                message: `Table '${tableName}' imported successfully with ${tableData.length} rows`,
                tableName: tableName,
                rowCount: tableData.length
            };
        } catch (error) {
            throw error;
        }
    }

    // ========== MODIFIED DATABASE OPERATIONS WITH FILE SYNC ==========

    // Enhanced INSERT with file sync
    async insertInto(tokens) {
        const tableName = tokens[2];
        const db = await this.getDB();

        if (!db.tables[tableName]) {
            throw new Error(`Table '${tableName}' does not exist`);
        }

        const query = tokens.join(' ');
        const valuesMatch = query.match(/VALUES\s*\((.*?)\)/i);
        if (!valuesMatch) {
            throw new Error('Invalid INSERT syntax: VALUES clause missing');
        }
        const providedValues = valuesMatch[1].split(',').map(val => val.trim().replace(/['"]/g, ""));

        let providedColumns = [];
        const firstParenIndex = query.indexOf('(');
        const valuesIndex = query.toUpperCase().indexOf('VALUES');

        if (firstParenIndex !== -1 && firstParenIndex < valuesIndex) {
            // Explicit columns: INSERT INTO t (a,b) VALUES ...
            // Extract content between first paren and the paren before VALUES
            const colMatch = query.substring(0, valuesIndex).match(/\((.*?)\)/);
            if (colMatch) {
                providedColumns = colMatch[1].split(',').map(c => c.trim());
            } else {
                throw new Error('Invalid INSERT syntax: parsing columns failed');
            }
        } else {
            // Implicit columns: INSERT INTO t VALUES ...
            providedColumns = Object.keys(db.tables[tableName].columns);
        }

        const row = {};

        // Iterate over table schema to construct full row
        Object.entries(db.tables[tableName].columns).forEach(([colName, colDef]) => {
            // Case-insensitive check
            const index = providedValues.length > 0 && providedColumns.length > 0
                ? providedColumns.findIndex(p => p.toUpperCase() === colName.toUpperCase())
                : -1;

            if (index !== -1) {
                // Column provided in query
                row[colName] = this.parseValue(providedValues[index]);
            } else {
                // Column missing - check for auto-increment, PK generation, or default

                // 1. Auto-Increment (Explicit flag OR Integer Primary Key)
                if (colDef.autoIncrement || (colDef.primaryKey && (colDef.type === 'INT' || colDef.type === 'INTEGER'))) {
                    // Simple max + 1 logic for auto increment
                    const maxId = db.tables[tableName].data.reduce((max, r) => {
                        const val = Number(r[colName]) || 0;
                        return val > max ? val : max;
                    }, 0);
                    row[colName] = maxId + 1;
                }
                // 2. Non-INT Primary Key Auto-Generation (Alphanumeric)
                else if (colDef.primaryKey) {
                    // Generate unique alphanumeric ID (Timestamp + Random suffix)
                    row[colName] = Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
                }
                // 3. Default Value
                else if (colDef.defaultValue !== null) {
                    row[colName] = this.parseValue(colDef.defaultValue);
                }
                // 4. Not Null Constraint
                else if (colDef.notNull) {
                    throw new Error(`Field '${colName}' cannot be NULL`);
                }
                // 5. Nullable
                else {
                    row[colName] = null;
                }
            }

            // TYPE VALIDATION
            const val = row[colName];
            if (val !== null) {
                if ((colDef.type === 'INT' || colDef.type === 'INTEGER') && isNaN(Number(val))) {
                    throw new Error(`Invalid type for column '${colName}': expected ${colDef.type}, got value '${val}'`);
                }
            }
        });

        // Check unique constraints
        Object.entries(db.tables[tableName].columns).forEach(([colName, colDef]) => {
            if (colDef.unique && row[colName] !== null) {
                const exists = db.tables[tableName].data.some(existingRow =>
                    existingRow[colName] == row[colName]
                );
                if (exists) {
                    throw new Error(`Duplicate value for unique column '${colName}'`);
                }
            }
        });

        db.tables[tableName].data.push(row);
        db.tables[tableName].metadata.rowCount++;
        await this.saveDB(db);

        // REAL-TIME FILE SYNC - Append to file
        await this.appendToSyncFile(tableName, 'INSERT', row);

        return {
            message: `Row inserted into '${tableName}' successfully`,
            result: [row],
            synced: this.syncEnabled
        };
    }

    // Enhanced UPDATE with file sync
    async updateTable(tokens) {
        const tableName = tokens[1];
        const db = await this.getDB();

        if (!db.tables[tableName]) {
            throw new Error(`Table '${tableName}' does not exist`);
        }

        const setIndex = tokens.indexOf("SET");
        const whereIndex = tokens.findIndex(token => token.toUpperCase() === "WHERE");

        let updatedCount = 0;
        const updatedRows = [];

        db.tables[tableName].data.forEach(row => {
            if (!whereIndex || this.evaluateCondition(tokens.slice(whereIndex), row)) {
                const oldData = { ...row }; // Store old data for sync

                // Schema-aware SET parsing
                for (let i = setIndex + 1; i < (whereIndex !== -1 ? whereIndex : tokens.length); i++) {
                    if (tokens[i] === '=' && i > setIndex + 1 && i < tokens.length - 1) {
                        const rawCol = tokens[i - 1];
                        const val = this.parseValue(tokens[i + 1].replace(/['"]/g, ""));

                        // Find actual column name (case-insensitive)
                        const actualCol = Object.keys(db.tables[tableName].columns).find(
                            c => c.toUpperCase() === rawCol.toUpperCase()
                        );

                        if (!actualCol) {
                            throw new Error(`Column '${rawCol}' does not exist in table '${tableName}'`);
                        }

                        row[actualCol] = val;
                    }
                }
                updatedCount++;
                updatedRows.push({
                    oldData: oldData,
                    newData: { ...row }
                });
            }
        });

        await this.saveDB(db);

        // REAL-TIME FILE SYNC - Append updates to file
        for (const update of updatedRows) {
            await this.appendToSyncFile(tableName, 'UPDATE', update);
        }

        return {
            message: `Table '${tableName}' updated successfully`,
            updatedRows: updatedCount,
            result: [],
            synced: this.syncEnabled
        };
    }

    // Enhanced DELETE with file sync
    async deleteFrom(tokens) {
        const tableName = tokens[2];
        const db = await this.getDB();

        if (!db.tables[tableName]) {
            throw new Error(`Table '${tableName}' does not exist`);
        }

        const whereIndex = tokens.findIndex(token => token.toUpperCase() === "WHERE");
        const initialCount = db.tables[tableName].data.length;
        let deletedRows = [];

        if (whereIndex !== -1) {
            deletedRows = db.tables[tableName].data.filter(row =>
                this.evaluateCondition(tokens.slice(whereIndex), row)
            );

            db.tables[tableName].data = db.tables[tableName].data.filter(row =>
                !this.evaluateCondition(tokens.slice(whereIndex), row)
            );
        } else {
            // Delete all rows if no WHERE clause
            deletedRows = [...db.tables[tableName].data];
            db.tables[tableName].data = [];
        }

        db.tables[tableName].metadata.rowCount = db.tables[tableName].data.length;
        const deletedCount = initialCount - db.tables[tableName].data.length;

        await this.saveDB(db);

        // REAL-TIME FILE SYNC - Append deletes to file
        for (const row of deletedRows) {
            await this.appendToSyncFile(tableName, 'DELETE', row);
        }

        return {
            message: `Rows deleted from '${tableName}' successfully`,
            deletedRows: deletedCount,
            result: deletedRows,
            synced: this.syncEnabled
        };
    }

    // Enhanced TRUNCATE with file sync
    async truncateTable(tokens) {
        const tableName = tokens[2];
        const db = await this.getDB();

        if (!db.tables[tableName]) {
            throw new Error(`Table '${tableName}' does not exist`);
        }

        const deletedRows = [...db.tables[tableName].data];
        const rowCount = db.tables[tableName].data.length;
        db.tables[tableName].data = [];
        db.tables[tableName].metadata.rowCount = 0;

        await this.saveDB(db);

        // REAL-TIME FILE SYNC - Append truncate operation
        for (const row of deletedRows) {
            await this.appendToSyncFile(tableName, 'DELETE', row);
        }

        return {
            message: `Table '${tableName}' truncated successfully`,
            deletedRows: rowCount,
            result: [],
            synced: this.syncEnabled
        };
    }

    // Execute SQL query with enhanced features and file sync
    async execute(query) {
        const startTime = performance.now();

        try {
            const tokens = this.parseSQLTokens(query);
            const command = tokens[0]?.toUpperCase();

            let result;
            switch (command) {
                case "CREATE":
                    if (tokens[1]?.toUpperCase() === "DATABASE") {
                        result = await this.createDatabase(tokens[2]);
                    } else if (tokens[1]?.toUpperCase() === "TABLE") {
                        result = await this.createTable(tokens);
                    } else if (tokens[1]?.toUpperCase() === "INDEX") {
                        result = await this.createIndex(tokens);
                    } else {
                        throw new Error("Invalid CREATE command");
                    }
                    break;
                case "INSERT": result = await this.insertInto(tokens); break;
                case "SELECT": result = await this.selectFrom(tokens); break;
                case "UPDATE": result = await this.updateTable(tokens); break;
                case "DELETE": result = await this.deleteFrom(tokens); break;
                case "DROP":
                    if (tokens[1]?.toUpperCase() === "DATABASE") {
                        result = await this.dropDatabase(tokens[2]);
                    } else if (tokens[1]?.toUpperCase() === "TABLE") {
                        result = await this.dropTable(tokens);
                    } else {
                        throw new Error("Invalid DROP command");
                    }
                    break;
                case "USE": result = await this.useDatabase(tokens); break;
                case "ALTER": result = await this.alterTable(tokens); break;
                case "TRUNCATE": result = await this.truncateTable(tokens); break;
                default: throw new Error("Invalid SQL command: " + command);
            }

            const endTime = performance.now();

            if (typeof result !== 'object' || result === null) {
                result = { message: 'Query executed successfully' };
            }

            result.executionTime = `${(endTime - startTime).toFixed(2)}ms`;
            this.addToHistory(query, result);

            return result;
        } catch (error) {
            const endTime = performance.now();
            const errorResult = {
                message: `Error: ${error.message}`,
                executionTime: `${(endTime - startTime).toFixed(2)}ms`,
                error: true
            };

            this.addToHistory(query, errorResult);
            throw error;
        }
    }

    // SQL token parsing
    parseSQLTokens(query) {
        // Don't replace spaces globally as it breaks strings
        query = query.trim();

        const tokens = [];
        let currentToken = '';
        let inQuotes = false;
        let quoteChar = '';

        for (let i = 0; i < query.length; i++) {
            const char = query[i];

            if ((char === "'" || char === '"') && !inQuotes) {
                inQuotes = true;
                quoteChar = char;
                currentToken += char;
            } else if (char === quoteChar && inQuotes) {
                inQuotes = false;
                currentToken += char;
                tokens.push(currentToken);
                currentToken = '';
            } else if (char === '(' && !inQuotes) {
                if (currentToken) {
                    tokens.push(currentToken);
                    currentToken = '';
                }
                tokens.push('(');
            } else if (char === ')' && !inQuotes) {
                if (currentToken) {
                    tokens.push(currentToken);
                    currentToken = '';
                }
                tokens.push(')');
            } else if (char === ',' && !inQuotes) {
                if (currentToken) {
                    tokens.push(currentToken);
                    currentToken = '';
                }
                tokens.push(',');
            } else if ((char === '=' || char === '>' || char === '<' || char === '!' || char === ';') && !inQuotes) {
                if (currentToken) {
                    tokens.push(currentToken);
                    currentToken = '';
                }

                if (char === '!' && query[i + 1] === '=') {
                    tokens.push('!=');
                    i++;
                } else if (char === '<' && query[i + 1] === '=') {
                    tokens.push('<=');
                    i++;
                } else if (char === '>' && query[i + 1] === '=') {
                    tokens.push('>=');
                    i++;
                } else {
                    tokens.push(char);
                }
            } else if (/\s/.test(char) && !inQuotes) {
                if (currentToken) {
                    tokens.push(currentToken);
                    currentToken = '';
                }
            } else {
                currentToken += char;
            }
        }

        if (currentToken) {
            tokens.push(currentToken);
        }

        return tokens.filter(token => token.trim());
    }

    // CREATE TABLE with constraints
    async createTable(tokens) {
        const tableName = tokens[2];
        let db = await this.getDB();

        if (db.tables[tableName]) {
            throw new Error(`Table '${tableName}' already exists`);
        }

        const query = tokens.join(' ');
        const columnMatch = query.match(/\((.*)\)/s);
        if (!columnMatch) {
            throw new Error('Invalid table definition');
        }

        const columns = {};
        const columnDefs = columnMatch[1].split(',').map(def => def.trim());

        columnDefs.forEach(def => {
            const parts = def.trim().split(/\s+/);
            const colName = parts[0];
            const colType = parts[1].toUpperCase();
            const constraints = parts.slice(2);

            columns[colName] = {
                type: colType,
                primaryKey: constraints.includes('PRIMARY') && constraints.includes('KEY'),
                autoIncrement: constraints.includes('AUTO_INCREMENT'),
                notNull: constraints.includes('NOT') && constraints.includes('NULL'),
                unique: constraints.includes('UNIQUE'),
                defaultValue: this.parseDefaultValue(constraints)
            };
        });

        db.tables[tableName] = {
            columns: columns,
            data: [],
            indexes: {},
            metadata: {
                created: new Date().toISOString(),
                rowCount: 0
            }
        };

        await this.saveDB(db);
        return {
            message: `Table '${tableName}' created successfully`,
            tableName: tableName,
            columns: columns,
            result: []
        };
    }

    // CREATE INDEX
    async createIndex(tokens) {
        const indexName = tokens[2];
        const tableName = tokens[4];
        const db = await this.getDB();

        if (!db.tables[tableName]) {
            throw new Error(`Table '${tableName}' does not exist`);
        }

        db.tables[tableName].indexes[indexName] = {
            created: new Date().toISOString()
        };

        await this.saveDB(db);
        return {
            message: `Index '${indexName}' created on table '${tableName}'`,
            result: []
        };
    }

    // Enhanced SELECT with aggregates and CASE
    async selectFrom(tokens) {
        const fromIndex = tokens.findIndex(token => token.toUpperCase() === 'FROM');
        if (fromIndex === -1) {
            throw new Error('Invalid SELECT query: missing FROM clause');
        }
        if (fromIndex + 1 >= tokens.length) {
            throw new Error('Invalid SELECT query: missing table name after FROM');
        }

        const tableName = tokens[fromIndex + 1];
        const db = await this.getDB();

        if (!db.tables[tableName]) {
            throw new Error(`Table '${tableName}' does not exist`);
        }

        let result = [...db.tables[tableName].data];

        // Handle DISTINCT
        if (tokens[1]?.toUpperCase() === 'DISTINCT') {
            result = this.processDistinct(result, tokens);
        }

        // Handle WHERE clause
        const whereIndex = tokens.findIndex(token => token.toUpperCase() === 'WHERE');
        if (whereIndex !== -1) {
            result = this.applyWhere(tokens.slice(whereIndex), result);
        }

        // Handle GROUP BY and HAVING
        const groupByIndex = tokens.findIndex(token => token.toUpperCase() === 'GROUP');
        let isGrouped = false;
        if (groupByIndex !== -1) {
            result = this.groupBy(tokens.slice(groupByIndex), result);
            isGrouped = true;
        }

        // Handle aggregates
        result = this.processAggregates(tokens, result, isGrouped);

        // Handle ORDER BY
        const orderIndex = tokens.findIndex(token => token.toUpperCase() === 'ORDER');
        if (orderIndex !== -1) {
            result = this.orderBy(tokens.slice(orderIndex), result);
        }

        // Apply PROJECTION (Select specific columns) - Do this BEFORE Distinct and Limit
        let selectColumns = this.getSelectColumns(tokens);
        selectColumns = selectColumns.filter(col => col.toUpperCase() !== 'DISTINCT');

        // STRICT SCHEMA VALIDATION
        if (!selectColumns.includes('*')) {
            const tableCols = Object.keys(db.tables[tableName].columns).map(c => c.toUpperCase());

            selectColumns.forEach(col => {
                const upperCol = col.toUpperCase();

                // Skip literals
                if (col.includes("'") || col.includes('"')) return;

                // Skip aggregates (simplified check)
                if (upperCol.includes('(') && upperCol.includes(')')) return;

                if (!tableCols.includes(upperCol)) {
                    throw new Error(`Column '${col}' does not exist in table '${tableName}'`);
                }
            });
        }

        const hasAggregate = selectColumns.some(col => {
            const upper = col.toUpperCase();
            return upper.includes('COUNT(') || upper.includes('SUM(') || upper.includes('AVG(') ||
                upper.includes('MIN(') || upper.includes('MAX(');
        });

        if (!hasAggregate && !selectColumns.includes('*')) {
            result = result.map(row => {
                const projectedRow = {};
                selectColumns.forEach(col => {
                    // Check if column exists strictly (case-insensitive)
                    const actualCol = Object.keys(row).find(k => k.toUpperCase() === col.toUpperCase());

                    if (actualCol) {
                        projectedRow[col] = row[actualCol];
                    } else if (col.includes("'") || col.includes('"')) {
                        // Literal? 'foo'
                        projectedRow[col] = col.replace(/^['"]|['"]$/g, "");
                    } else {
                        // STRICT MODE: Throw error if column not found
                        throw new Error(`Column '${col}' does not exist in table '${tableName}'`);
                    }
                });
                return projectedRow;
            });
        }

        // Apply DISTINCT (Now on projected rows)
        if (tokens[1]?.toUpperCase() === 'DISTINCT') {
            result = this.processDistinct(result, tokens);
        }

        // Apply LIMIT and OFFSET (Last)
        const limitIndex = tokens.findIndex(token => token.toUpperCase() === 'LIMIT');
        if (limitIndex !== -1) {
            result = this.limitWithOffset(tokens.slice(limitIndex), result);
        }

        return {
            result: result,
            tableName: tableName,
            columns: selectColumns.includes('*') ? Object.keys(db.tables[tableName].columns) : selectColumns
        };
    }

    // PROCESS DISTINCT
    processDistinct(data, tokens) {
        const seen = new Set();
        return data.filter(row => {
            const key = JSON.stringify(row);
            return seen.has(key) ? false : seen.add(key);
        });
    }

    // PROCESS AGGREGATES
    processAggregates(tokens, data, isGrouped) {
        const selectColumns = this.getSelectColumns(tokens);
        const hasAggregate = selectColumns.some(col => {
            const upper = col.toUpperCase();
            return upper.includes('COUNT(') || upper.includes('SUM(') || upper.includes('AVG(') ||
                upper.includes('MIN(') || upper.includes('MAX(');
        });

        if (!hasAggregate) {
            // If grouped but no aggregates, collapse to representative rows (like DISTINCT)
            return isGrouped ? data.map(group => group[0]) : data;
        }

        if (data.length === 0) return [];

        // Helper to compute aggregates for a single group/dataset
        const computeStats = (dataset) => {
            const aggResult = {};
            // Use first row of dataset for non-aggregate columns (standard SQL behavior varies, strict mode fails, this is lenient)
            const representative = dataset[0] || {};

            selectColumns.forEach(col => {
                const upperCol = col.toUpperCase();

                // If it's a simple column, take from representative
                if (!upperCol.includes('(')) {
                    // Case-insensitive lookup
                    const actualCol = Object.keys(representative).find(k => k.toUpperCase() === upperCol);

                    if (actualCol) {
                        aggResult[col] = representative[actualCol];
                    }
                    return;
                }

                if (upperCol.startsWith('COUNT(')) {
                    aggResult[col] = dataset.length;
                }
                else if (upperCol.startsWith('SUM(')) {
                    const match = col.match(/SUM\((.*)\)/i);
                    const column = match ? match[1] : '';
                    aggResult[col] = dataset.reduce((sum, row) => sum + (Number(row[column]) || 0), 0);
                }
                else if (upperCol.startsWith('AVG(')) {
                    const match = col.match(/AVG\((.*)\)/i);
                    const column = match ? match[1] : '';
                    let count = 0;
                    const sum = dataset.reduce((s, row) => {
                        const val = row[column];
                        if (val !== null && val !== undefined && val !== '') {
                            const num = Number(val);
                            if (!isNaN(num)) {
                                count++;
                                return s + num;
                            }
                        }
                        return s;
                    }, 0);
                    aggResult[col] = count > 0 ? sum / count : 0;
                }
                else if (upperCol.startsWith('MIN(')) {
                    const match = col.match(/MIN\((.*)\)/i);
                    const column = match ? match[1] : '';
                    const values = dataset.map(row => row[column]).filter(v => v !== null && v !== undefined && v !== '');

                    if (values.length === 0) {
                        aggResult[col] = null;
                    } else {
                        const allNumbers = values.every(v => !isNaN(Number(v)));
                        if (allNumbers) {
                            aggResult[col] = values.reduce((min, v) => Math.min(min, Number(v)), Infinity);
                        } else {
                            values.sort();
                            aggResult[col] = values[0];
                        }
                    }
                }
                else if (upperCol.startsWith('MAX(')) {
                    const match = col.match(/MAX\((.*)\)/i);
                    const column = match ? match[1] : '';
                    const values = dataset.map(row => row[column]).filter(v => v !== null && v !== undefined && v !== '');

                    if (values.length === 0) {
                        aggResult[col] = null;
                    } else {
                        const allNumbers = values.every(v => !isNaN(Number(v)));
                        if (allNumbers) {
                            aggResult[col] = values.reduce((max, v) => Math.max(max, Number(v)), -Infinity);
                        } else {
                            values.sort();
                            aggResult[col] = values[values.length - 1];
                        }
                    }
                }
            });
            return aggResult;
        };

        if (isGrouped) {
            return data.map(group => computeStats(group));
        } else {
            // Global aggregate -> single row result
            return [computeStats(data)];
        }
    }

    applyWhere(tokens, data) {
        return data.filter(row => {
            return this.evaluateCondition(tokens, row);
        });
    }

    safeEvalCondition(expression) {
        try {
            // Tokenize the expression respecting quotes
            const tokens = this._tokenizeExpression(expression);
            return this._evaluateTokens(tokens);
        } catch (e) {
            console.error('Error in safe evaluation:', expression, e);
            return false;
        }
    }

    _tokenizeExpression(expr) {
        const tokens = [];
        let current = '';
        let inString = false;
        let stringChar = '';

        for (let i = 0; i < expr.length; i++) {
            const char = expr[i];
            const nextChar = expr[i + 1] || '';

            // Handle quotes
            if ((char === "'" || char === '"') && !inString) {
                inString = true;
                stringChar = char;
                current += char;
            } else if (char === stringChar && inString) {
                inString = false;
                current += char;
            } else if (!inString) {
                // Handle two-character operators
                const twoCharOp = char + nextChar;
                if (['===', '!==', '>=', '<=', '||', '&&'].includes(twoCharOp)) {
                    if (current.trim()) tokens.push(current.trim());
                    tokens.push(twoCharOp);
                    current = '';
                    i++; // Skip next char
                }
                // Handle single-character operators
                else if (['(', ')'].includes(char)) {
                    if (current.trim()) tokens.push(current.trim());
                    tokens.push(char);
                    current = '';
                } else if (char === ' ') {
                    if (current.trim()) tokens.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            } else {
                current += char;
            }
        }

        if (current.trim()) tokens.push(current.trim());
        return tokens;
    }

    _evaluateTokens(tokens) {
        return this._evaluateOr(tokens, { index: 0 });
    }

    _evaluateOr(tokens, state) {
        let left = this._evaluateAnd(tokens, state);

        while (state.index < tokens.length && tokens[state.index] === '||') {
            state.index++; // skip ||
            const right = this._evaluateAnd(tokens, state);
            left = left || right;
        }

        return left;
    }

    _evaluateAnd(tokens, state) {
        let left = this._evaluateComparison(tokens, state);

        while (state.index < tokens.length && tokens[state.index] === '&&') {
            state.index++; // skip &&
            const right = this._evaluateComparison(tokens, state);
            left = left && right;
        }

        return left;
    }

    _evaluateComparison(tokens, state) {
        let left = this._evaluatePrimary(tokens, state);

        const comparison = tokens[state.index];
        if (comparison && ['===', '!==', '>', '<', '>=', '<='].includes(comparison)) {
            state.index++;
            const right = this._evaluatePrimary(tokens, state);
            return this._compare(left, comparison, right);
        }

        return left;
    }

    _evaluatePrimary(tokens, state) {
        const token = tokens[state.index];

        if (token === '(') {
            state.index++; // skip (
            const result = this._evaluateOr(tokens, state);
            state.index++; // skip )
            return result;
        }

        state.index++;
        return this._parseValue(token);
    }

    _parseValue(token) {
        if (token === 'null') return null;
        if (token === 'true') return true;
        if (token === 'false') return false;
        if (token.startsWith("'") && token.endsWith("'")) {
            return token.slice(1, -1);
        }
        if (token.startsWith('"') && token.endsWith('"')) {
            return token.slice(1, -1);
        }
        if (!isNaN(token) && token.trim() !== '') {
            return Number(token);
        }
        return token;
    }

    _compare(left, op, right) {
        switch (op) {
            case '===': return left === right;
            case '!==': return left !== right;
            case '>': return left > right;
            case '<': return left < right;
            case '>=': return left >= right;
            case '<=': return left <= right;
            default: return false;
        }
    }

    evaluateCondition(tokens, row) {
        // Create a copy to avoid modifying the original array if it's passed by reference logic elsewhere
        let workingTokens = [...tokens];

        // Remove 'WHERE' if it's the first token
        if (workingTokens.length > 0 && workingTokens[0].toUpperCase() === 'WHERE') {
            workingTokens.shift();
        }

        // TRUNCATE: Only evaluate the WHERE clause. 
        // Ignore everything after GROUP BY, ORDER BY, or LIMIT
        const stopKeywords = ['GROUP', 'ORDER', 'LIMIT', 'OFFSET'];
        const stopIndex = workingTokens.findIndex(t => stopKeywords.includes(t.toUpperCase()));
        if (stopIndex !== -1) {
            workingTokens = workingTokens.slice(0, stopIndex);
        }

        if (workingTokens.length === 0) return true;

        let condition = workingTokens.join(' ');

        // Find all column names in the condition and replace with row values
        // This is a simple implementation and might be fragile with complex conditions
        // Sort keys by length desc to avoid replacing substrings
        const sortedKeys = Object.keys(row).sort((a, b) => b.length - a.length);

        for (const key of sortedKeys) {
            // Case-insensitive regex to match whole words only
            const regex = new RegExp(`\\b${key}\\b`, 'gi');
            let val = row[key];
            if (typeof val === 'string') val = `'${val}'`;
            if (val === null) val = 'null';

            condition = condition.replace(regex, val);
        }

        try {
            // Replace SQL operators with JS equivalents
            // IMPORTANT: Replace multi-char operators FIRST, then single =
            // to avoid >= becoming >=== etc.
            condition = condition.replace(/<>/g, '!==')
                .replace(/>=/g, '>=')
                .replace(/<=/g, '<=')
                .replace(/!=/g, '!==')
                .replace(/(?<![><!])=(?!=)/g, '===')
                .replace(/\bOR\b/gi, '||')
                .replace(/\bAND\b/gi, '&&')
                .replace(/\bIS\s+NULL\b/gi, '=== null')
                .replace(/\bIS\s+NOT\s+NULL\b/gi, '!== null');

            // Handle LIKE
            if (condition.includes('LIKE')) {
                // Very basic LIKE support
                return true; // Placeholder
            }

            return this.safeEvalCondition(condition);

        } catch (e) {
            console.error('Error evaluating condition:', condition, e);
            return false;
        }
    }

    // GROUP BY implementation
    groupBy(tokens, data) {
        // tokens: [GROUP, BY, col1, col2]
        const byIndex = tokens.findIndex(t => t.toUpperCase() === 'BY');
        if (byIndex === -1) return data;

        const column = tokens[byIndex + 1];
        if (!column) return data;

        // Find actual column case-insensitively
        const actualCol = data.length > 0 ? Object.keys(data[0]).find(k => k.toUpperCase() === column.toUpperCase()) : column;

        if (!actualCol) return data;

        const groups = {};
        data.forEach(row => {
            const key = row[actualCol];
            if (!groups[key]) groups[key] = [];
            groups[key].push(row);
        });

        return Object.values(groups);
    }

    // ORDER BY implementation
    orderBy(tokens, data) {
        // tokens: [ORDER, BY, col, ASC/DESC]
        const byIndex = tokens.findIndex(t => t.toUpperCase() === 'BY');
        if (byIndex === -1) return data;

        const column = tokens[byIndex + 1];
        if (!column) return data;

        const direction = tokens[byIndex + 2]?.toUpperCase() === 'DESC' ? -1 : 1;

        // Find actual column case-insensitively
        const actualCol = data.length > 0 ? Object.keys(data[0]).find(k => k.toUpperCase() === column.toUpperCase()) : column;

        return data.sort((a, b) => {
            const valA = a[actualCol];
            const valB = b[actualCol];

            if (valA < valB) return -1 * direction;
            if (valA > valB) return 1 * direction;
            return 0;
        });
    }

    // LIMIT with OFFSET
    limitWithOffset(tokens, result) {
        let limit = parseInt(tokens[1], 10);
        let offset = 0;

        const offsetIndex = tokens.findIndex(token => token.toUpperCase() === 'OFFSET');
        if (offsetIndex !== -1) {
            offset = parseInt(tokens[offsetIndex + 1], 10);
        }

        if (isNaN(limit)) limit = result.length;
        if (isNaN(offset)) offset = 0;

        return result.slice(offset, offset + limit);
    }

    // Helper methods
    getSelectColumns(tokens) {
        const selectIndex = tokens.findIndex(token => token.toUpperCase() === 'SELECT');
        const fromIndex = tokens.findIndex(token => token.toUpperCase() === 'FROM');

        if (selectIndex === -1 || fromIndex === -1) return ['*'];

        let start = selectIndex + 1;
        if (tokens[start] && tokens[start].toUpperCase() === 'DISTINCT') {
            start++;
        }
        const rawTokens = tokens.slice(start, fromIndex);
        const columns = [];
        let current = '';
        let parenDepth = 0;

        for (const token of rawTokens) {
            if (token === ',' && parenDepth === 0) {
                if (current) columns.push(current);
                current = '';
            } else {
                if (token === '(') parenDepth++;
                if (token === ')') parenDepth--;
                current += token;
            }
        }
        if (current) columns.push(current);

        return columns;
    }

    parseDefaultValue(constraints) {
        const defaultIndex = constraints.indexOf('DEFAULT');
        return defaultIndex !== -1 && constraints[defaultIndex + 1] ?
            constraints[defaultIndex + 1].replace(/'/g, '') : null;
    }

    parseValue(value) {
        if (value === 'true') return true;
        if (value === 'false') return false;
        if (value === 'NULL') return null;
        if (!isNaN(value) && value.trim() !== '') return Number(value);
        return value;
    }

    // ALTER TABLE
    async alterTable(tokens) {
        const tableName = tokens[2];
        const db = await this.getDB();

        if (!db.tables[tableName]) {
            throw new Error(`Table '${tableName}' does not exist`);
        }

        const operation = tokens[3]?.toUpperCase();

        if (operation === 'ADD') {
            let columnName = tokens[4];
            let columnType = tokens[5];

            // Handle optional COLUMN keyword
            if (columnName && columnName.toUpperCase() === 'COLUMN') {
                columnName = tokens[5];
                columnType = tokens[6];
            }

            if (!columnName || !columnType) {
                throw new Error('Invalid ALTER TABLE syntax: Missing column name or type');
            }

            // Check existence case-insensitively
            const exists = Object.keys(db.tables[tableName].columns).some(
                c => c.toUpperCase() === columnName.toUpperCase()
            );

            if (exists) {
                throw new Error(`Column '${columnName}' already exists`);
            }

            db.tables[tableName].columns[columnName] = {
                type: columnType,
                primaryKey: false,
                notNull: false,
                unique: false,
                defaultValue: null
            };

            db.tables[tableName].data.forEach(row => {
                row[columnName] = null;
            });

            await this.saveDB(db);
            return {
                message: `Column '${columnName}' added to table '${tableName}'`,
                result: []
            };
        } else {
            throw new Error(`Unsupported ALTER TABLE operation: ${operation}`);
        }
    }

    // DROP TABLE
    async dropTable(tokens) {

        const tableName = tokens[2];
        const db = await this.getDB();

        if (!db.tables[tableName]) {
            throw new Error(`Table '${tableName}' does not exist`);
        }

        delete db.tables[tableName];
        await this.saveDB(db);

        return {
            message: `Table '${tableName}' dropped successfully`,
            result: [],
            tableDropped: tableName
        };
    }

    // DROP DATABASE
    async dropDatabase(dbName) {
        if (!dbName) {
            throw new Error('Database name is required');
        }

        const dbKey = `CongoDB_${dbName}`;
        if (!await this._idbGet(dbKey)) {
            throw new Error(`Database '${dbName}' does not exist`);
        }

        await this._idbRemove(dbKey);
        return {
            message: `Database '${dbName}' dropped successfully`,
            databaseName: dbName,
            result: []
        };
    }

    // USE DATABASE
    async useDatabase(tokens) {
        const dbName = tokens[1];
        if (!dbName) {
            throw new Error('Database name required');
        }
        await this.switchDatabase(dbName);
        return {
            message: `Database changed to '${dbName}'`,
            result: []
        };
    }

    // Query history
    addToHistory(query, result) {
        try {
            const history = JSON.parse(localStorage.getItem('queryHistory') || '[]');
            const historyEntry = {
                query: query,
                timestamp: new Date().toISOString(),
                executionTime: result.executionTime,
                success: !result.error
            };

            history.unshift(historyEntry);
            if (history.length > 100) history.pop();

            localStorage.setItem('queryHistory', JSON.stringify(history));
        } catch (error) {
            console.error('Error adding to query history:', error);
        }
    }

    getQueryHistory() {
        return JSON.parse(localStorage.getItem('queryHistory') || '[]');
    }

    clearQueryHistory() {
        localStorage.removeItem('queryHistory');
    }

    // User management
    login(username, password) {
        const usersDB = JSON.parse(localStorage.getItem('CongoDB_users'));
        const user = usersDB.tables.users.find(u =>
            u.username === username && u.password === password
        );

        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            return user;
        }
        throw new Error('Invalid username or password');
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    register(username, password, role = 'user') {
        const usersDB = JSON.parse(localStorage.getItem('CongoDB_users'));

        if (usersDB.tables.users.find(u => u.username === username)) {
            throw new Error('Username already exists');
        }

        const newUser = {
            id: usersDB.tables.users.length + 1,
            username: username,
            password: password,
            role: role,
            created: new Date().toISOString()
        };

        usersDB.tables.users.push(newUser);
        localStorage.setItem('CongoDB_users', JSON.stringify(usersDB));
        return newUser;
    }

    getCurrentUser() {
        return this.currentUser || JSON.parse(localStorage.getItem('currentUser'));
    }

    // ========== SQL DUMP PARSER ==========

    async parseSQLDump(sqlContent) {
        const dbData = {
            tables: {},
            metadata: {
                created: new Date().toISOString(),
                lastModified: new Date().toISOString(),
                version: '1.0',
                source: 'sql_import'
            }
        };

        // Remove comments
        const cleanSQL = sqlContent.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

        // Process statements with yielding to prevent UI freeze
        let current = '';
        let inQuote = false;
        let quoteChar = '';

        const len = cleanSQL.length;
        for (let i = 0; i < len; i++) {
            // Yield every 50000 chars
            if (i % 50000 === 0) await new Promise(resolve => setTimeout(resolve, 0));

            const char = cleanSQL[i];
            if ((char === "'" || char === '"' || char === '`') && !inQuote) {
                inQuote = true;
                quoteChar = char;
            } else if (char === quoteChar && inQuote) {
                if (i + 1 < len && cleanSQL[i + 1] === quoteChar) {
                    current += char;
                    i++;
                } else if (cleanSQL[i - 1] !== '\\') {
                    inQuote = false;
                }
            }

            if (char === ';' && !inQuote) {
                const stmt = current.trim();
                if (stmt) {
                    if (stmt.match(/^CREATE\s+TABLE/i)) {
                        this.parseCreateTableSQL(stmt, dbData);
                    } else if (stmt.match(/^INSERT\s+INTO/i)) {
                        this.parseInsertSQL(stmt, dbData);
                    }
                }
                current = '';
            } else {
                current += char;
            }
        }

        // Process last statement
        const stmt = current.trim();
        if (stmt) {
            if (stmt.match(/^CREATE\s+TABLE/i)) {
                this.parseCreateTableSQL(stmt, dbData);
            } else if (stmt.match(/^INSERT\s+INTO/i)) {
                this.parseInsertSQL(stmt, dbData);
            }
        }

        return dbData;
    }

    parseCreateTableSQL(stmt, dbData) {
        const tableNameMatch = stmt.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"]?(\w+)[`"]?/i);
        if (!tableNameMatch) return;
        const tableName = tableNameMatch[1];

        const firstParen = stmt.indexOf('(');
        const lastParen = stmt.lastIndexOf(')');

        if (firstParen === -1 || lastParen === -1 || lastParen <= firstParen) return;

        const body = stmt.substring(firstParen + 1, lastParen);
        const definitions = this.splitSqlDefinitions(body);
        const columns = {};

        definitions.forEach(def => {
            def = def.trim();
            if (!def) return;

            // Skip constraints/keys defined at table level for now, unless it's PRIMARY KEY
            if (def.match(/^(PRIMARY\s+KEY|KEY|UNIQUE\s+KEY|CONSTRAINT|INDEX)/i)) {
                if (def.match(/^PRIMARY\s+KEY/i)) {
                    const pkMatch = def.match(/\([`"]?(\w+)[`"]?\)/);
                    if (pkMatch && columns[pkMatch[1]]) {
                        columns[pkMatch[1]].primaryKey = true;
                    }
                }
                return;
            }

            // Column definition
            const parts = def.split(/\s+/);
            let colName = parts[0].replace(/[`"]/g, '');
            let type = parts[1] || 'TEXT';
            type = type.replace(/\(.*\)/, '').toUpperCase();

            columns[colName] = {
                type: type,
                primaryKey: def.toUpperCase().includes('PRIMARY KEY'),
                notNull: def.toUpperCase().includes('NOT NULL'),
                unique: def.toUpperCase().includes('UNIQUE'),
                defaultValue: null,
                autoIncrement: def.toUpperCase().includes('AUTO_INCREMENT')
            };
        });

        dbData.tables[tableName] = {
            columns: columns,
            data: [],
            indexes: {},
            metadata: {
                created: new Date().toISOString(),
                rowCount: 0
            }
        };
    }

    parseInsertSQL(stmt, dbData) {
        const tableNameMatch = stmt.match(/INSERT\s+INTO\s+[`"]?(\w+)[`"]?/i);
        if (!tableNameMatch) return;
        const tableName = tableNameMatch[1];

        if (!dbData.tables[tableName]) return;

        const valuesIndex = stmt.toUpperCase().indexOf('VALUES');
        if (valuesIndex === -1) return;

        let columns = [];
        const columnsPart = stmt.substring(0, valuesIndex).match(/\((.*?)\)/);
        if (columnsPart) {
            columns = columnsPart[1].split(',').map(c => c.trim().replace(/[`"]/g, ''));
        } else {
            columns = Object.keys(dbData.tables[tableName].columns);
        }

        const valuesPart = stmt.substring(valuesIndex + 6).trim();
        const rows = this.parseSqlValues(valuesPart);

        rows.forEach(rowValues => {
            const rowData = {};
            columns.forEach((col, index) => {
                if (index < rowValues.length) {
                    rowData[col] = rowValues[index];
                }
            });
            dbData.tables[tableName].data.push(rowData);
        });

        dbData.tables[tableName].metadata.rowCount = dbData.tables[tableName].data.length;
    }

    splitSqlDefinitions(str) {
        const result = [];
        let current = '';
        let parenLevel = 0;
        let inQuote = false;
        let quoteChar = '';

        for (let i = 0; i < str.length; i++) {
            const char = str[i];
            if ((char === "'" || char === '"' || char === '`') && !inQuote) {
                inQuote = true;
                quoteChar = char;
            } else if (char === quoteChar && inQuote) {
                if (i + 1 < str.length && str[i + 1] === quoteChar) i++;
                else inQuote = false;
            } else if (char === '(' && !inQuote) {
                parenLevel++;
            } else if (char === ')' && !inQuote) {
                parenLevel--;
            }

            if (char === ',' && parenLevel === 0 && !inQuote) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        if (current.trim()) result.push(current.trim());
        return result;
    }

    parseSqlValues(str) {
        const rows = [];
        let currentRow = [];
        let currentVal = '';
        let inTuple = false;
        let inQuote = false;
        let quoteChar = '';

        for (let i = 0; i < str.length; i++) {
            const char = str[i];

            if ((char === "'" || char === '"') && !inQuote) {
                inQuote = true;
                quoteChar = char;
            } else if (char === quoteChar && inQuote) {
                if (i + 1 < str.length && str[i + 1] === quoteChar) {
                    currentVal += char;
                    i++;
                } else if (str[i - 1] !== '\\') {
                    inQuote = false;
                }
            }

            if (char === '(' && !inQuote && !inTuple) {
                inTuple = true;
                currentRow = [];
                currentVal = '';
            } else if (char === ')' && !inQuote && inTuple) {
                inTuple = false;
                currentRow.push(this.cleanSqlValue(currentVal));
                rows.push(currentRow);
                currentVal = '';
            } else if (char === ',' && !inQuote) {
                if (inTuple) {
                    currentRow.push(this.cleanSqlValue(currentVal));
                    currentVal = '';
                }
            } else {
                if (inTuple || inQuote) {
                    currentVal += char;
                }
            }
        }
        return rows;
    }

    cleanSqlValue(val) {
        val = val.trim();
        if (val.startsWith("'") && val.endsWith("'")) {
            val = val.substring(1, val.length - 1);
            // Unescape single quotes
            return val.replace(/''/g, "'").replace(/\\'/g, "'");
        }
        if (val.toUpperCase() === 'NULL') return null;
        if (!isNaN(val) && val !== '') return Number(val);
        return val;
    }
    // [DISABLED] Full State Export for Sync
    // This method is permanently disabled to prevent overwriting the append-only log with a snapshot.
    // Use a separate export function for backups.
    // async exportFullStateToSyncFile() {
    //     throw new Error('Full export is disabled for real-time sync. Use a separate export file.');
    // }

    // [New] Automated Sync & Encryption Tests
    async runAutomatedSyncTests() {
        console.group('Running Automated Sync Tests...');
        const originalDbName = this.dbName;
        const testDbName = 'test_sync_db_' + Date.now();
        const testFileHandle = {
            name: 'test_sync.ndjson',
            _content: '',
            getFile: async () => new Blob([testFileHandle._content]),
            createWritable: async ({ keepExistingData } = {}) => ({
                write: async (chunk) => {
                    if (!keepExistingData) testFileHandle._content = chunk;
                    else testFileHandle._content += chunk;
                },
                seek: async () => { },
                close: async () => { }
            })
        };

        try {
            // Setup
            await this.switchDatabase(testDbName);
            await this.enableRealTimeSync(testFileHandle, true); // Enable Encryption
            console.log('✅ Test 1: Env Setup & Encryption Enabled');

            // Test 1: Write Operations
            await this.insertInto(['INSERT', 'INTO', 'users', 'VALUES', '(1, "alice")']);
            await this.insertInto(['INSERT', 'INTO', 'users', 'VALUES', '(2, "bob")']);
            console.log('✅ Test 2: Operations Written');

            // Test 2: Verify Encryption
            if (!testFileHandle._content.includes('"e":true')) {
                throw new Error('File content does not appear encrypted');
            }
            console.log('✅ Test 3: Encryption verified in file');

            // Test 3: Verify Integrity Chain
            const lines = testFileHandle._content.trim().split('\n');
            if (lines.length !== 3) throw new Error(`Expected 3 lines (Header + 2 Ops), found ${lines.length}`);
            console.log('✅ Test 4: Line count verified');

            // Test 4: Replay/Consumption
            await this.stopSync();
            await this.consumeSyncLog(testFileHandle);
            const db = await this.getDB();
            if (db.tables.users.data.length !== 2) throw new Error('Replay failed to reconstruct data');
            console.log('✅ Test 5: Replay & Decryption successful');

            // Test 5: Export Guard
            try {
                await this.exportFullStateToSyncFile();
                throw new Error('Export guard failed');
            } catch (e) {
                if (!e.message.includes('disabled')) throw e;
            }
            console.log('✅ Test 6: Export guard verified');

            this.showToast('All automated sync tests passed!', 'success');

        } catch (error) {
            console.error('Test Failed:', error);
            this.showToast(`Test Failed: ${error.message}`, 'error');
        } finally {
            // Cleanup (switch back to original DB, maybe delete test DB)
            await this.switchDatabase(originalDbName);
            console.groupEnd();
        }
    }
}
