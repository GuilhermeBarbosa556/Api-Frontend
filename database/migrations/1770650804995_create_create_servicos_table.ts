import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'servicos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('prestador_id').unsigned().references('id').inTable('prestadores').onDelete('CASCADE')
      table.string('titulo', 255).notNullable()
      table.text('descricao').notNullable()
      table.decimal('preco', 10, 2).nullable()
      table.string('categoria', 100).notNullable()
      table.boolean('ativo').defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}