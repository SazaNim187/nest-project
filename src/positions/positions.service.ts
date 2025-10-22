import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class PositionsService {
  constructor(private readonly db: DatabaseService) {}
  private pool = () => this.db.getPool();

  async create(position_name: string, position_code: string) {
    const [result] = await this.pool().execute<OkPacket>(
      'INSERT INTO positions (position_name, position_code) VALUES (?, ?)',
      [position_name, position_code],
    );
    return {
      message: 'Nagibo na su Position XD',
      data: { id: result.insertId, position_name, position_code },
    };
  }

  async findAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM positions',
    );
    return rows;
  }

  async findOne(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM positions WHERE position_id = ?',
      [id],
    );
    const position = rows[0];
    if (!position) throw new NotFoundException(`Position ID ${id} not found`);
    return position;
  }

  async update(id: number, position_name?: string, position_code?: string) {
    await this.findOne(id); 

    const fields: string[] = [];
    const values: any[] = [];

    if (position_name) {
      fields.push('position_name = ?');
      values.push(position_name);
    }
    if (position_code) {
      fields.push('position_code = ?');
      values.push(position_code);
    }

    if (fields.length > 0) {
      values.push(id);
      const sql = `UPDATE positions SET ${fields.join(', ')} WHERE position_id = ?`;
      await this.pool().execute(sql, values);
    }

    const updated = await this.findOne(id);
    return { message: 'Na ribayan na su position', data: updated };
  }

  async delete(id: number) {
    await this.findOne(id); 
    const [res] = await this.pool().execute<OkPacket>(
      'DELETE FROM positions WHERE position_id = ?',
      [id],
    );
    return { message: ` NA DELETE NA ANG <<Position ID ${id}>> HAHAHA ` };
  }
}
