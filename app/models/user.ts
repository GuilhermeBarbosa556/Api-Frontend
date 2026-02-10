import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import Prestador from './prestador.js'
import Avaliacao from './avaliacao.js'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare nome: string

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare telefone: string

  @column()
  declare localizacao: string

  @column()
  declare tipo: 'client' | 'provider' | 'admin'

  @column()
  declare categoria?: string

  @column()
  declare descricao?: string

  @column()
  declare fotoUrl?: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasMany(() => Prestador)
  declare prestadores: HasMany<typeof Prestador>

  @hasMany(() => Avaliacao, { foreignKey: 'clienteId' })
  declare avaliacoesFeitas: HasMany<typeof Avaliacao>

  static accessTokens = DbAccessTokensProvider.forModel(User)
}