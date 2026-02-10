import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class AuthController {
  async register({ request, response }: HttpContext) {
    const data = request.only([
      'nome', 'email', 'password', 'telefone', 'localizacao', 'tipo'
    ])

    try {
      const user = await User.create(data)

      // Se for prestador, criar registro na tabela prestadores
      if (user.tipo === 'provider') {
        const Prestador = (await import('#models/prestador')).default
        await Prestador.create({
          userId: user.id,
          nome: user.nome,
          email: user.email,
          telefone: user.telefone || '',
          whatsapp: user.telefone || '',
          localizacao: user.localizacao || '',
          categoria: '',
          descricao: '',
        })
      }

      const token = await User.accessTokens.create(user)

      return response.created({
        user: user.serialize(),
        token: token.value?.release(),
      })
    } catch (error) {
      // Verificar se é erro de email duplicado
      if (error.code === 'ER_DUP_ENTRY' || error.message?.includes('email_unique')) {
        return response.badRequest({ error: 'Este e-mail já está cadastrado' })
      }
      return response.badRequest({ error: error.message || 'Erro ao criar conta' })
    }
  }

  async login({ request, response }: HttpContext) {
    const { email, password } = request.only(['email', 'password'])

    try {
      const user = await User.verifyCredentials(email, password)
      const token = await User.accessTokens.create(user)

      // Buscar dados adicionais se for prestador
      let prestadorData = {}
      if (user.tipo === 'provider') {
        const Prestador = (await import('#models/prestador')).default
        const prestador = await Prestador.query().where('user_id', user.id).first()
        if (prestador) {
          prestadorData = prestador.serialize()
        }
      }

      return response.ok({
        user: {
          ...user.serialize(),
          ...prestadorData,
        },
        token: token.value?.release(),
      })
    } catch (error) {
      return response.unauthorized({ error: 'E-mail ou senha incorreta' })
    }
  }

  async logout({ auth, response }: HttpContext) {
    const user = auth.user!
    await User.accessTokens.delete(user, user.currentAccessToken.identifier)
    return response.ok({ message: 'Logout realizado com sucesso' })
  }

  async me({ auth, response }: HttpContext) {
    const user = auth.user!
    
    let prestadorData = {}
    if (user.tipo === 'provider') {
      const Prestador = (await import('#models/prestador')).default
      const prestador = await Prestador.query().where('user_id', user.id).first()
      if (prestador) {
        prestadorData = prestador.serialize()
      }
    }

    return response.ok({
      ...user.serialize(),
      ...prestadorData,
    })
  }
}