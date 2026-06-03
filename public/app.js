// public/app.js

// COLE AQUI o ID que você gerou no Google Cloud Console
const CLIENT_ID_GOOGLE = '298173567823-0skbf42aha2cl58vr05j8d0lcnvlrvt1.apps.googleusercontent.com';

// ==========================================
// 1. INICIALIZAÇÃO (Chamada automaticamente pelo script do Google no HTML)
// ==========================================
function inicializarGoogleLogin() {
    google.accounts.id.initialize({
        client_id: CLIENT_ID_GOOGLE,
        callback: manipularRespostaGoogle, // Função que rodará após o login
        auto_select: false, // Não loga automaticamente
    });

    // Renderiza o botão oficial do Google no container HTML
    google.accounts.id.renderButton(
        document.getElementById("google-btn-container"),
        { theme: "outline", size: "large", type: "standard", shape: "pill", text: "signin_with", logo_alignment: "left" }
    );
}

// ==========================================
// 2. TRATAMENTO DO LOGIN
// ==========================================
async function manipularRespostaGoogle(response) {
    // O Google nos dá um token JWT enorme (response.credential)
    const googleToken = response.credential;
    const msgErro = document.getElementById('msg-erro');
    if(msgErro) msgErro.innerText = 'Autenticando...';

    try {
        // Envia este token para o nosso Servidor (Backend) validar
        const respostaBackend = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: googleToken })
        });

        const resultado = await respostaBackend.json();

        if (respostaBackend.ok) {
            // O servidor validou e guardou o Cookie de segurança.
            // Agora redirecionamos baseados no Papel (Role) que o servidor nos disse.
            if (resultado.role === 'admin') {
                window.location.href = '/admin';
            } else {
                window.location.href = '/usuario';
            }
        } else {
            // Servidor negou (usuário não cadastrado ou token falso)
            if(msgErro) msgErro.innerText = `Erro: ${resultado.error}`;
            google.accounts.id.disableAutoSelect(); // Limpa seleção automática para tentar de novo
        }

    } catch (error) {
        console.error('Erro na comunicação com o servidor:', error);
        if(msgErro) msgErro.innerText = 'Erro ao conectar com o servidor.';
    }
}

// ==========================================
// 3. LOGOUT
// ==========================================
async function fazerLogout() {
    try {
        // Avisa o servidor para apagar o Cookie de sessão HTTP-Only
        await fetch('/api/logout', { method: 'POST' });
        // Redireciona para o login
        window.location.href = '/login.html';
    } catch (error) {
        console.error('Erro no logout:', error);
    }
}
// Garante que o botão seja renderizado assim que a janela carregar
window.onload = inicializarGoogleLogin;