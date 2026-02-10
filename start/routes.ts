import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

// API Routes
router.post('/api/auth/register', '#controllers/AuthController.register')
router.post('/api/auth/login', '#controllers/AuthController.login')
router.post('/api/auth/logout', '#controllers/AuthController.logout').use(middleware.auth())
router.get('/api/auth/me', '#controllers/AuthController.me').use(middleware.auth())

router.get('/api/prestadores', '#controllers/PrestadorController.index')
router.get('/api/prestadores/:id', '#controllers/PrestadorController.show')
router.put('/api/prestadores/:id', '#controllers/PrestadorController.update').use(middleware.auth())
router.get('/api/prestadores/:id/stats', '#controllers/PrestadorController.stats')
router.get('/api/prestadores/:id/avaliacoes', '#controllers/AvaliacaoController.index')
router.get('/api/servicos', '#controllers/ServicosController.indexAll')
router.post('/api/avaliacoes', '#controllers/AvaliacaoController.store').use(middleware.auth())

// Serviços
router.get('/api/prestadores/:prestadorId/servicos', '#controllers/ServicosController.index')
router.post('/api/servicos', '#controllers/ServicosController.store').use(middleware.auth())
router.put('/api/servicos/:id', '#controllers/ServicosController.update').use(middleware.auth())
router.delete('/api/servicos/:id', '#controllers/ServicosController.destroy').use(middleware.auth())

// Static Files - Colocar no FINAL (a rota catch-all serve o index.html para o SPA)
router.get('*', async ({ response, request }) => {
    // Se for requisição de API, retornar 404
    if (request.url().startsWith('/api')) {
        return response.notFound({ error: 'Route not found' })
    }
    // Para outras rotas, servir o index.html (SPA routing)
    return response.download('public/index.html', true)
})