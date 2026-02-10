import type { HttpContext } from '@adonisjs/core/http'
import Avaliacao from '#models/avaliacao'
import Prestador from '#models/prestador'

export default class AvaliacaoController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.user!
    const { prestadorId, rating, comment, servicoId } = request.only([
      'prestadorId', 'rating', 'comment', 'servicoId'
    ])

    try {
      // Verificar se prestador existe
      await Prestador.findOrFail(prestadorId)

      // Criar avaliação
      const avaliacao = await Avaliacao.create({
        prestadorId,
        clienteId: user.id,
        rating,
        comment,
        servicoId,
      })

      // Atualizar média do prestador
      await this.atualizarMediaPrestador(prestadorId)

      return response.created(avaliacao)
    } catch (error) {
      return response.badRequest({ error: error.message })
    }
  }

  async index({ params, response }: HttpContext) {
    const prestadorId = params.id

    const avaliacoes = await Avaliacao.query()
      .where('prestador_id', prestadorId)
      .preload('cliente')
      .orderBy('created_at', 'desc')
      .paginate(1, 50)

    return response.ok(avaliacoes)
  }

  async show({ params, response }: HttpContext) {
    const avaliacao = await Avaliacao.findOrFail(params.id)
    await avaliacao.load('cliente')
    await avaliacao.load('prestador')

    return response.ok(avaliacao)
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.user!
    const avaliacao = await Avaliacao.findOrFail(params.id)

    // Verificar se o usuário é o autor da avaliação
    if (avaliacao.clienteId !== user.id && user.tipo !== 'admin') {
      return response.forbidden({ error: 'Você não tem permissão para excluir esta avaliação' })
    }

    await avaliacao.delete()

    // Atualizar média do prestador
    await this.atualizarMediaPrestador(avaliacao.prestadorId)

    return response.ok({ message: 'Avaliação excluída com sucesso' })
  }

  private async atualizarMediaPrestador(prestadorId: number) {
    const prestador = await Prestador.findOrFail(prestadorId)

    const avaliacoes = await prestador.related('avaliacoes').query()
    
    if (avaliacoes.length > 0) {
      const totalRating = avaliacoes.reduce((sum, a) => sum + a.rating, 0)
      const media = totalRating / avaliacoes.length

      prestador.avaliacaoMedia = parseFloat(media.toFixed(2))
      prestador.totalAvaliacoes = avaliacoes.length
      await prestador.save()
    }
  }
}