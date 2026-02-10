import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'avaliacoes'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('prestador_id').unsigned().references('id').inTable('prestadores').onDelete('CASCADE')
      table.integer('cliente_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.integer('rating').unsigned().notNullable().checkBetween([1, 5])
      table.text('comment')
      table.integer('servico_id').unsigned().nullable()
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}