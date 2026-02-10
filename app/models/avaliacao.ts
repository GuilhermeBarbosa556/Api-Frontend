import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './user.js'
import Prestador from './prestador.js'

export default class Avaliacao extends BaseModel {
  static table = 'avaliacoes'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare prestadorId: number

  @column()
  declare clienteId: number

  @column()
  declare rating: number

  @column()
  declare comment: string

  @column()
  declare servicoId?: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => Prestador)
  declare prestador: BelongsTo<typeof Prestador>

  @belongsTo(() => User, { foreignKey: 'clienteId' })
  declare cliente: BelongsTo<typeof User>
}