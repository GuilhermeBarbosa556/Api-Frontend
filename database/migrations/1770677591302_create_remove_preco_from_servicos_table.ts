import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'servicos'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('preco')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.decimal('preco', 10, 2).nullable()
    })
  }
}