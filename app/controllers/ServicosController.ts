import type { HttpContext } from '@adonisjs/core/http'
import Servico from '#models/servico'
import Prestador from '#models/prestador'

export default class ServicosController {
  // Listar todos os serviços ativos com informações do prestador
  async indexAll({ response }: HttpContext) {
    try {
      const servicos = await Servico.query()
        .where('ativo', true)
        .preload('prestador')
        .orderBy('created_at', 'desc')
      
      // Format the response to include provider information
      const formattedServicos = servicos.map(servico => ({
        id: servico.id,
        titulo: servico.titulo,
        descricao: servico.descricao,
        categoria: servico.categoria,
        ativo: Boolean(servico.ativo),
        createdAt: servico.createdAt,
        updatedAt: servico.updatedAt,
        prestador: {
          id: servico.prestador.id,
          nome: servico.prestador.nome,
          categoria: servico.prestador.categoria,
          descricao: servico.prestador.descricao,
          avaliacaoMedia: parseFloat(servico.prestador.avaliacaoMedia?.toString() || '0'),
          totalAvaliacoes: servico.prestador.totalAvaliacoes,
          localizacao: servico.prestador.localizacao,
          telefone: servico.prestador.telefone,
          email: servico.prestador.email
        }
      }))
      
      return response.ok(formattedServicos)
    } catch (error) {
      return response.badRequest({ error: 'Erro ao buscar serviços' })
    }
  }

  // Listar serviços de um prestador
  async index({ params, response }: HttpContext) {
    try {
      const servicos = await Servico.query()
        .where('prestador_id', params.prestadorId)
        .where('ativo', true)
        .orderBy('created_at', 'desc')
      
      return response.ok(servicos)
    } catch (error) {
      return response.badRequest({ error: 'Erro ao buscar serviços' })
    }
  }

  // Criar um novo serviço
  async store({ request, auth, response }: HttpContext) {
    try {
      const user = auth.user!
      
      // Verificar se o usuário é um prestador
      if (user.tipo !== 'provider') {
        return response.forbidden({ error: 'Apenas prestadores podem cadastrar serviços' })
      }

      // Buscar o prestador
      const prestador = await Prestador.query().where('user_id', user.id).first()
      
      if (!prestador) {
        return response.notFound({ error: 'Prestador não encontrado' })
      }

      const data = request.only(['titulo', 'descricao', 'categoria'])
      
      const servico = await Servico.create({
        prestadorId: prestador.id,
        ...data,
      })

      return response.created(servico)
    } catch (error) {
      return response.badRequest({ error: error.message || 'Erro ao criar serviço' })
    }
  }

  // Atualizar um serviço
  async update({ params, request, auth, response }: HttpContext) {
    try {
      const user = auth.user!
      const servico = await Servico.findOrFail(params.id)
      
      // Verificar se o serviço pertence ao prestador
      const prestador = await Prestador.query().where('user_id', user.id).first()
      
      if (!prestador || servico.prestadorId !== prestador.id) {
        return response.forbidden({ error: 'Você não tem permissão para editar este serviço' })
      }

      const data = request.only(['titulo', 'descricao', 'categoria', 'ativo'])
      servico.merge(data)
      await servico.save()

      return response.ok(servico)
    } catch (error) {
      return response.badRequest({ error: 'Erro ao atualizar serviço' })
    }
  }

  // Deletar um serviço
  async destroy({ params, auth, response }: HttpContext) {
    try {
      const user = auth.user!
      const servico = await Servico.findOrFail(params.id)
      
      // Verificar se o serviço pertence ao prestador
      const prestador = await Prestador.query().where('user_id', user.id).first()
      
      if (!prestador || servico.prestadorId !== prestador.id) {
        return response.forbidden({ error: 'Você não tem permissão para deletar este serviço' })
      }

      await servico.delete()
      return response.ok({ message: 'Serviço deletado com sucesso' })
    } catch (error) {
      return response.badRequest({ error: 'Erro ao deletar serviço' })
    }
  }
}