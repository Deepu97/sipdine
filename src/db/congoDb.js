import { CongoDB } from '../lib/engine.js';

const db = new CongoDB('sipndine_local');

export async function initCongoDb() {

    try {
        try {
            await db.createDatabase('sipndine_local');
        }
        catch (e) { /* Ignore if already exists */ }

        const Tables = [
            `CREATE TABLE local_rooms (
            id INT AUTO_INCREMENT PRIMARY KEY,
            number TEXT,
            type TEXT,
            floor INT,
            status TEXT,
            guest TEXT,
            rate DECIMAL,
            checkout TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_reservations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            reservation_id TEXT,
            guest_name TEXT,
            room_number TEXT,
            check_in TEXT,
            check_out TEXT,
            nights INT,
            status TEXT,
            vip INT,
            company_name TEXT,
            rate DECIMAL,
            phone TEXT,
            email TEXT,
            special_requests TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_guests (
            id INT AUTO_INCREMENT PRIMARY KEY,
            guest_id TEXT,
            first_name TEXT,
            last_name TEXT,
            email TEXT,
            phone TEXT,
            country TEXT,
            city TEXT,
            vip INT,
            blacklist INT,
            blacklist_reason TEXT,
            total_stays INT,
            total_spend DECIMAL,
            last_stay TEXT,
            loyalty_tier TEXT,
            preferred_room TEXT,
            special_requests TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_bills (
            id INT AUTO_INCREMENT PRIMARY KEY,
            bill_num TEXT,
            guest TEXT,
            room TEXT,
            amount DECIMAL,
            status TEXT,
            date TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_inventory (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name TEXT,
            sku TEXT,
            quantity DECIMAL,
            unit TEXT,
            min_stock INT,
            supplier TEXT,
            status TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_employees (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name TEXT,
            role TEXT,
            department TEXT,
            email TEXT,
            password TEXT,
            phone TEXT,
            status TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username TEXT,
            email TEXT,
            role TEXT,
            status TEXT,
            last_login TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_id TEXT,
            order_num TEXT,
            type TEXT,
            table_number TEXT,
            room_number TEXT,
            items TEXT,
            status TEXT,
            created_at TEXT,
            total DECIMAL,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_menu_items (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name TEXT,
            category TEXT,
            price DECIMAL,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_settings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            key TEXT,
            value TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_banquet_halls (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name TEXT,
            capacity INT,
            base_price_per_plate DECIMAL,
            available_slots TEXT,
            _clientMutationId TEXT
           )`,
            `CREATE TABLE local_banquet_bookings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            hall_id TEXT,
            date TEXT,
            slot_id TEXT,
            slot_name TEXT,
            slot_start_time TEXT,
            slot_end_time TEXT,
            slot_display_name TEXT,
            minimum_guests INT,
            price_per_plate DECIMAL,
            final_price DECIMAL,
            food_menu TEXT,
            facilities TEXT,
            additional_services TEXT,
            notes TEXT,
            client_name TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_meeting_rooms (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name TEXT,
            capacity INT,
            floor INT,
            facilities TEXT,
            status TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_meeting_room_bookings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            room_id TEXT,
            room_name TEXT,
            date TEXT,
            start_time TEXT,
            end_time TEXT,
            attendees_name TEXT,
            facilities TEXT,
            status TEXT,
            booked_by TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_waitlist (
            id INT AUTO_INCREMENT PRIMARY KEY,
            guest_name TEXT,
            email TEXT,
            phone TEXT,
            preferred_check_in TEXT,
            preferred_check_out TEXT,
            room_type TEXT,
            guests INT,
            priority TEXT,
            date_added TEXT,
            status TEXT,
            notes TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_stay_extensions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            reservation_id TEXT,
            guest_name TEXT,
            current_checkout TEXT,
            new_checkout TEXT,
            room_number TEXT,
            additional_nights INT,
            rate_per_night DECIMAL,
            total_amount DECIMAL,
            status TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_lost_found (
            id INT AUTO_INCREMENT PRIMARY KEY,
            description TEXT,
            category TEXT,
            found INT,
            photo_url TEXT,
            location TEXT,
            room_number TEXT,
            date_found TEXT,
            status TEXT,
            storage_loc TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_damage_items (
            id INT AUTO_INCREMENT PRIMARY KEY,
            item TEXT,
            quantity INT,
            estimated_cost DECIMAL,
            category TEXT,
            photo_url TEXT,
            notes TEXT,
            approved INT,
            requires_approval INT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_room_shifts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            from_room TEXT,
            to_room TEXT,
            guest_name TEXT,
            reason TEXT,
            notes TEXT,
            shifted_at TEXT,
            _clientMutationId TEXT
            )`,
            `CREATE TABLE local_reservation_guests (
            id INT AUTO_INCREMENT PRIMARY KEY,
            reservation_id TEXT,
            name TEXT,
            email TEXT,
            phone TEXT,
            id_type TEXT,
            id_number TEXT,
            id_document TEXT,
            photo TEXT,
            relation TEXT,
            alloted_room TEXT,
            _clientMutationId TEXT
            )`,

            //queue table

            `CREATE TABLE _congo_api_queue (
            id INT AUTO_INCREMENT PRIMARY KEY,
            method TEXT,
            url TEXT,
            headers TEXT,
            payload TEXT,
            meta TEXT,
            timestamp TEXT,
            status TEXT
            )`
        ]

        for (const sql of Tables) {
            try {
                await db.execute(sql);
            }
            catch (e) { /* Ignore if already exists */ }
        }
    }
    catch (e) {
        console.error('[SipNDine] DB Init Failed:', e);
    }
};

export default db;
