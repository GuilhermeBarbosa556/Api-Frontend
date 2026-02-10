import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Prestador from '#models/prestador'

export default class TestSeeder extends BaseSeeder {
  async run() {
    // Criar usuário cliente de teste
    const cliente = await User.create({
      nome: 'Cliente Teste',
      email: 'cliente@teste.com',
      password: '123456',
      tipo: 'client'
    })

    // Criar usuário prestador de teste
    const prestadorUser = await User.create({
      nome: 'Prestador Teste',
      email: 'prestador@teste.com',
      password: '123456',
      tipo: 'provider'
    })

    // Criar prestador
    await Prestador.create({
      userId: prestadorUser.id,
      nome: 'Prestador Teste',
      email: 'prestador@teste.com',
      telefone: '(11) 99999-9999',
      whatsapp: '(11) 99999-9999',
      localizacao: 'São Paulo, SP',
      categoria: 'Eletricista',
      descricao: 'Serviço de eletricista especializado',
      ativo: true
    })

    console.log('Dados de teste criados com sucesso!')
    console.log('Cliente:', cliente.email, 'Senha: 123456')
    console.log('Prestador:', prestadorUser.email, 'Senha: 123456')
  }
}