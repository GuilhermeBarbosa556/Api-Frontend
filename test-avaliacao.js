const apiUrl = 'http://localhost:52299/api';

async function testAvaliacao() {
    try {
        // Primeiro fazer login
        console.log('Fazendo login...');
        const loginResponse = await fetch(`${apiUrl}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'cliente@teste.com',
                password: '123456'
            })
        });

        const loginData = await loginResponse.json();
        console.log('Login response:', loginData);

        if (!loginData.token) {
            console.error('Falha no login');
            return;
        }

        // Tentar criar avaliação
        console.log('Criando avaliação...');
        const avaliacaoResponse = await fetch(`${apiUrl}/avaliacoes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${loginData.token}`
            },
            body: JSON.stringify({
                prestadorId: 1,
                rating: 5,
                comment: 'Excelente serviço!'
            })
        });

        const avaliacaoData = await avaliacaoResponse.json();
        console.log('Avaliação response:', avaliacaoData);

        if (avaliacaoResponse.ok) {
            console.log('✅ Avaliação criada com sucesso!');
        } else {
            console.error('❌ Erro ao criar avaliação:', avaliacaoData);
        }

    } catch (error) {
        console.error('Erro:', error);
    }
}

testAvaliacao();