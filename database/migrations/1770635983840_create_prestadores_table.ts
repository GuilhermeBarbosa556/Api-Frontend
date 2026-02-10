import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'prestadores'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.string('nome', 255).notNullable()
      table.string('email', 255).notNullable()
      table.string('telefone', 20).notNullable()
      table.string('whatsapp', 20).notNullable()
      table.string('localizacao', 255).notNullable()
      table.string('categoria', 100).notNullable()
      table.text('descricao').notNullable()
      table.decimal('avaliacao_media', 3, 2).defaultTo(0)
      table.integer('total_avaliacoes').defaultTo(0)
      table.integer('total_servicos').defaultTo(0)
      table.boolean('ativo').defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}