import type { HttpContext } from '@adonisjs/core/http'
import Prestador from '#models/prestador'

export default class PrestadorController {
  async index({ request, response }: HttpContext) {
    const { categoria, search, sort } = request.qs()
    
    // Buscar apenas prestadores que têm serviços cadastrados
    const query = Prestador.query()
      .where('ativo', true)
      .whereHas('servicos', (servicosQuery) => {
        servicosQuery.where('ativo', true)
      })

    if (categoria) {
      query.where('categoria', categoria)
    }

    if (search) {
      query.where((builder) => {
        builder
          .where('nome', 'like', `%${search}%`)
          .orWhere('descricao', 'like', `%${search}%`)
          .orWhere('categoria', 'like', `%${search}%`)
      })
    }

    if (sort === 'rating') {
      query.orderBy('avaliacao_media', 'desc')
    } else if (sort === 'distance') {
      // Aqui você implementaria a lógica de distância se tiver coordenadas
      query.orderBy('localizacao')
    }

    const prestadores = await query.paginate(request.input('page', 1), 20)

    return response.ok(prestadores)
  }

  async show({ params, response }: HttpContext) {
    const prestador = await Prestador.findOrFail(params.id)

    // Carregar avaliações junto
    await prestador.load('avaliacoes', (query) => {
      query.preload('cliente').orderBy('created_at', 'desc')
    })

    return response.ok(prestador)
  }

  // Atualizar perfil do prestador
  async update({ params, request, auth, response }: HttpContext) {
    try {
      const user = auth.user!
      const prestador = await Prestador.findOrFail(params.id)
      
      // Verificar se o prestador pertence ao usuário logado
      if (prestador.userId !== user.id) {
        return response.forbidden({ error: 'Você não tem permissão para editar este perfil' })
      }

      const data = request.only(['nome', 'email', 'telefone', 'whatsapp', 'localizacao', 'categoria', 'descricao'])
      prestador.merge(data)
      await prestador.save()

      // Também atualizar dados do usuário se necessário
      if (data.nome || data.email || data.telefone || data.localizacao) {
        const userData: any = {}
        if (data.nome) userData.nome = data.nome
        if (data.email) userData.email = data.email
        if (data.telefone) userData.telefone = data.telefone
        if (data.localizacao) userData.localizacao = data.localizacao
        if (data.categoria) userData.categoria = data.categoria
        if (data.descricao) userData.descricao = data.descricao
        
        user.merge(userData)
        await user.save()
      }

      return response.ok(prestador)
    } catch (error) {
      return response.badRequest({ error: 'Erro ao atualizar perfil' })
    }
  }

  async stats({ params, response }: HttpContext) {
    const prestador = await Prestador.findOrFail(params.id)

    const avaliacoes = await prestador.related('avaliacoes').query()
    
    const stats = {
      total: avaliacoes.length,
      media: prestador.avaliacaoMedia,
      distribuicao: {
        1: avaliacoes.filter(a => a.rating === 1).length,
        2: avaliacoes.filter(a => a.rating === 2).length,
        3: avaliacoes.filter(a => a.rating === 3).length,
        4: avaliacoes.filter(a => a.rating === 4).length,
        5: avaliacoes.filter(a => a.rating === 5).length,
      }
    }

    return response.ok(stats)
  }
}