// src/sync/handlers.ts
// Sync Handlers — Optimistic updates + server response handling
// Each handler group is added as its module is integrated.
import db from '../db/congoDb.js';
// ---- Section 1: Reservation Wizard ----

export const reservationHandlers = {
    // Create a new reservation
    create: {
        optimistic: async (ctx: any) => {
            const r = ctx.request.data;
            const safeCompanyName = typeof btoa === 'function' ? btoa(r.company_name || '') : (r.company_name || '');
            const safeSpecialRequests = typeof btoa === 'function' ? btoa(r.special_requests || '') : (r.special_requests || '');
            await ctx.db.execute(
                `INSERT INTO local_reservations (reservation_id, guest_name, room_number, check_in, check_out, nights, status, vip, company_name, rate, phone, email, special_requests, _clientMutationId)
                 VALUES ('${r.reservation_id}','${r.guest_name}','${r.room_number}','${r.check_in}','${r.check_out}',${r.nights},'${r.status}',${r.vip ? 1 : 0},'${safeCompanyName}',${r.rate || 0},'${r.phone || ''}','${r.email || ''}','${safeSpecialRequests}','${ctx.mutationId}')`
            );
        },
        onSuccess: async (ctx: any) => {
            const r = ctx.response;
            await ctx.db.execute(
                `UPDATE local_reservations SET reservation_id='${r.reservation_id}', status='${r.status}' WHERE _clientMutationId='${ctx.mutationId}'`
            );
        },
        onFailure: async (ctx: any) => {
            const status = ctx.error?.response?.status ?? 0;
            if (status >= 400 && status < 500) {
                await ctx.db.execute(
                    `DELETE FROM local_reservations WHERE _clientMutationId='${ctx.mutationId}'`
                );
            }
        },
    },

    // Update reservation status (confirm, cancel, check-in)
    updateStatus: {
        optimistic: async (ctx: any) => {
            await ctx.db.execute(
                `UPDATE local_reservations SET status='${ctx.request.data.status}', _clientMutationId='${ctx.mutationId}' WHERE reservation_id='${ctx.request.data.reservation_id}'`
            );
        },
        onSuccess: async (ctx: any) => {
            const r = ctx.response;
            await ctx.db.execute(
                `UPDATE local_reservations SET status='${r.status}' WHERE reservation_id='${r.reservation_id}'`
            );
        },
        onFailure: async (ctx: any) => {
            const status = ctx.error?.response?.status ?? 0;
            if (status >= 400 && status < 500) {
                await ctx.db.execute(
                    `UPDATE local_reservations SET status='${ctx.request.data.previousStatus}' WHERE reservation_id='${ctx.request.data.reservation_id}'`
                );
            }
        },
    },
};

export const reservationGuestHandlers = {
    create: {
        optimistic: async (ctx: any) => {
            const g = ctx.request.data;
            await ctx.db.execute(
                `INSERT INTO local_reservation_guests (reservation_id, name, email, phone, id_type, id_number, id_document, photo, relation, alloted_room, _clientMutationId)
                 VALUES ('${g.reservation_id}','${g.name}','${g.email}','${g.phone}','${g.id_type || 'Passport'}','${g.id_number || ''}','${g.id_document || ''}','${g.photo || ''}','${g.relation || 'Primary Guest'}','${g.alloted_room || ''}','${ctx.mutationId}')`
            );

            // Optionally upsert into local_guests (CRM) using shared fields
            const existingGuest = await ctx.db.execute(
                `SELECT id FROM local_guests WHERE email='${g.email}'`
            );
            if (!existingGuest.result || existingGuest.result.length === 0) {
                await ctx.db.execute(
                    `INSERT INTO local_guests (first_name, last_name, email, phone, total_stays, total_spend, loyalty_tier, _clientMutationId)
                     VALUES ('${g.name}','','${g.email}','${g.phone}',0,0,'None','${ctx.mutationId}')`
                );
            }
        },
        onSuccess: async (ctx: any) => {
            const g = ctx.response;
            await ctx.db.execute(
                `UPDATE local_reservation_guests SET id=${g.id} WHERE _clientMutationId='${ctx.mutationId}'`
            );
        },
        onFailure: async (ctx: any) => {
            const status = ctx.error?.response?.status ?? 0;
            if (status >= 400 && status < 500) {
                await ctx.db.execute(
                    `DELETE FROM local_reservation_guests WHERE _clientMutationId='${ctx.mutationId}'`
                );
            }
        },
    },

    // Remove a guest from a reservation
    delete: {
        optimistic: async (ctx: any) => {
            await ctx.db.execute(
                `DELETE FROM local_reservation_guests WHERE id=${ctx.request.data.id}`
            );
        },
        onSuccess: async (ctx: any) => { /* Server confirmed */ },
        onFailure: async (ctx: any) => {
            const g = ctx.request.data;
            await ctx.db.execute(
                `INSERT INTO local_reservation_guests (id, reservation_id, name, email, phone, id_type, id_number, id_document, photo, relation, alloted_room)
                 VALUES (${g.id},'${g.reservation_id}','${g.name}','${g.email}','${g.phone}','${g.id_type}','${g.id_number}','${g.id_document || ''}','${g.photo || ''}','${g.relation}','${g.alloted_room || ''}')`
            );
        },
    },

    // Update allotted room for a guest (Step 5 room assignment)
    updateRoom: {
        optimistic: async (ctx: any) => {
            await ctx.db.execute(
                `UPDATE local_reservation_guests SET alloted_room='${ctx.request.data.alloted_room}', _clientMutationId='${ctx.mutationId}' WHERE id=${ctx.request.data.id}`
            );
        },
        onSuccess: async (ctx: any) => { /* Server confirmed */ },
        onFailure: async (ctx: any) => {
            await ctx.db.execute(
                `UPDATE local_reservation_guests SET alloted_room='${ctx.request.data.previousRoom}' WHERE id=${ctx.request.data.id}`
            );
        },
    },
};

