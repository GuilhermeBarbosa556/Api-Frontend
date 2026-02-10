const API_BASE_URL = 'http://localhost:3333/api'

class ApiService {
  constructor() {
    this.token = localStorage.getItem('token')
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Erro na requisição')
    }

    return response.json()
  }

  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    
    if (data.token) {
      this.token = data.token
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    }
    
    return data
  }

  async register(userData) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
    
    if (data.token) {
      this.token = data.token
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    }
    
    return data
  }

  async getPrestadores(filters = {}) {
    const query = new URLSearchParams(filters).toString()
    return this.request(`/prestadores?${query}`)
  }

  async getPrestador(id) {
    return this.request(`/prestadores/${id}`)
  }

  async getAvaliacoes(prestadorId) {
    return this.request(`/prestadores/${prestadorId}/avaliacoes`)
  }

  async createAvaliacao(avaliacaoData) {
    return this.request('/avaliacoes', {
      method: 'POST',
      body: JSON.stringify(avaliacaoData),
    })
  }

  async logout() {
    await this.request('/auth/logout', { method: 'POST' })
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    this.token = null
  }

  async getMe() {
    return this.request('/auth/me')
  }
}

// Exemplo de uso no frontend
const api = new ApiService()

// Login
async function fazerLogin(email, password) {
  try {
    const data = await api.login(email, password)
    console.log('Login realizado:', data.user)
    return data
  } catch (error) {
    console.error('Erro no login:', error)
    throw error
  }
}

// Carregar prestadores
async function carregarPrestadores() {
  try {
    const response = await api.getPrestadores()
    return response.data // AdonisJS retorna paginação
  } catch (error) {
    console.error('Erro ao carregar prestadores:', error)
    return []
  }
}

// Criar avaliação
async function criarAvaliacao(prestadorId, rating, comment) {
  try {
    const avaliacao = await api.createAvaliacao({
      prestadorId,
      rating,
      comment,
    })
    return avaliacao
  } catch (error) {
    console.error('Erro ao criar avaliação:', error)
    throw error
  }
}