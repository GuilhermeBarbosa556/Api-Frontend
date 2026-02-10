import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from './user.js'
import Avaliacao from './avaliacao.js'
import Servico from './servico.js'

export default class Prestador extends BaseModel {
  static table = 'prestadores'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare nome: string

  @column()
  declare email: string

  @column()
  declare telefone: string

  @column()
  declare whatsapp: string

  @column()
  declare localizacao: string

  @column()
  declare categoria: string

  @column()
  declare descricao: string

  @column()
  declare avaliacaoMedia: number

  @column()
  declare totalAvaliacoes: number

  @column()
  declare totalServicos: number

  @column()
  declare ativo: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @hasMany(() => Avaliacao)
  declare avaliacoes: HasMany<typeof Avaliacao>

  @hasMany(() => Servico)
  declare servicos: HasMany<typeof Servico>
}