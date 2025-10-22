import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService) {}
  private pool = () => this.db.getPool();

  
  async createUser(username: string, password: string, role = 'User') {
    console.log('createUser received:', { username, password, role });

    const hashed = await bcrypt.hash(password, 10);

    
    const [typeRows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT type_id FROM types WHERE type_name = ?',
      [role],
    );

    let type_id: number;

    if (typeRows.length === 0) {
      console.warn(`Role '${role}' not found — creating it automatically...`);
      const [insertResult] = await this.pool().execute<OkPacket>(
        'INSERT INTO types (type_code, type_name) VALUES (?, ?)',
        [role.toUpperCase(), role],
      );

      type_id = insertResult.insertId;
    } else {
      type_id = (typeRows[0] as any).type_id;
    }

    
    const [result] = await this.pool().execute<OkPacket>(
      'INSERT INTO users (username, password, type_id) VALUES (?, ?, ?)',
      [username, hashed, type_id],
    );

    return { id: result.insertId, username, role };
  }

  async findByUsername(username: string) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      `SELECT u.id, u.username, u.password, t.type_name AS role, u.refresh_token
       FROM users u
       JOIN types t ON u.type_id = t.type_id
       WHERE u.username = ?`,
      [username],
    );
    return rows[0];
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      `SELECT u.id, u.username, t.type_name AS role, u.created_at
       FROM users u
       JOIN types t ON u.type_id = t.type_id
       WHERE u.id = ?`,
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      `SELECT u.id, u.username, t.type_name AS role, u.created_at
       FROM users u
       JOIN types t ON u.type_id = t.type_id`,
    );
    return rows;
  }

  async updateUser(
    id: number,
    partial: { username?: string; password?: string; role?: string },
  ) {
    const fields: string[] = [];
    const values: any[] = [];

    if (partial.username) {
      fields.push('username = ?');
      values.push(partial.username);
    }

    if (partial.password) {
      const hashed = await bcrypt.hash(partial.password, 10);
      fields.push('password = ?');
      values.push(hashed);
    }

    if (partial.role) {
      
      const [typeRows] = await this.pool().execute<RowDataPacket[]>(
        'SELECT type_id FROM types WHERE type_name = ?',
        [partial.role],
      );
      if (typeRows.length === 0)
        throw new NotFoundException(`Role '${partial.role}' not found`);
      const type_id = (typeRows[0] as any).type_id;
      fields.push('type_id = ?');
      values.push(type_id);
    }

    if (fields.length === 0) return await this.findById(id);

    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    await this.pool().execute(sql, values);
    return this.findById(id);
  }

  async deleteUser(id: number) {
    const [res] = await this.pool().execute<OkPacket>(
      'DELETE FROM users WHERE id = ?',
      [id],
    );
    return res.affectedRows > 0;
  }

  async setRefreshToken(id: number, refreshToken: string | null) {
    await this.pool().execute(
      'UPDATE users SET refresh_token = ? WHERE id = ?',
      [refreshToken, id],
    );
  }

  async findByRefreshToken(refreshToken: string) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      `SELECT u.id, u.username, t.type_name AS role
       FROM users u
       JOIN types t ON u.type_id = t.type_id
       WHERE u.refresh_token = ?`,
      [refreshToken],
    );
    return rows[0];
  }
}
