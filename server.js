const express = require('express');
const path = require('path');
const fs = require('fs');
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = 3000;

// ==========================================
// CONFIGURAÇÕES DE SEGURANÇA
// ==========================================
// Substitua o valor abaixo pelo "ID do cliente" que você gerou no Google Cloud
const CLIENT_ID = '298173567823-0skbf42aha2cl58vr05j8d0lcnvlrvt1.apps.googleusercontent.com';
const client = new OAuth2Client(CLIENT_ID);

// Essa chave assina os nossos tokens. Em um projeto real, ela ficaria escondida.
const SECRET_KEY = 'chave_secreta_para_o_trabalho'; 

// ==========================================
// MIDDLEWARES (Interceptadores)
// ==========================================
app.use(express.json()); // Permite que o servidor entenda dados no formato JSON
app.use(cookieParser()); // Permite que o servidor leia os Cookies de segurança
// Serve os arquivos públicos (CSS, JS, Login e Negado) liberados para todos
app.use(express.static(path.join(__dirname, 'public'))); 

// ==========================================
// ROTA DE AUTENTICAÇÃO (O coração do sistema)
// ==========================================
app.post('/api/auth', async (req, res) => {
    const { token } = req.body;

    try {
        // 1. Valida o Token JWT diretamente com os servidores do Google
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const userEmail = payload.email; // O e-mail garantido como verdadeiro pelo Google

        console.log("-----------------------------------------");
        console.log("O Google confirmou o e-mail:", userEmail);
        
        // 2. Lê o nosso "Banco de Dados" (usuarios.json)
        const usuariosData = fs.readFileSync(path.join(__dirname, 'usuarios.json'));
        const usuarios = JSON.parse(usuariosData);

        // 3. Verifica se o e-mail do Google existe na nossa lista e qual o seu papel (Role)
        const usuarioEncontrado = usuarios.find(u => u.email === userEmail);

        if (!usuarioEncontrado) {
            // Se não estiver no JSON, barra o acesso imediatamente.
            return res.status(403).json({ error: 'Acesso negado. Usuário não cadastrado.' });
        }

        // 4. Cria o "Crachá de Acesso" interno do nosso sistema (Token JWT)
        const sessionToken = jwt.sign(
            { email: usuarioEncontrado.email, role: usuarioEncontrado.role },
            SECRET_KEY,
            { expiresIn: '1h' } // O acesso expira em 1 hora
        );

        // 5. A JOGADA DE SEGURANÇA: Envia o token como um Cookie HTTP-Only.
        // Isso impede que o Vanilla JS (ou um hacker pelo console do navegador) roube a sessão.
        res.cookie('session', sessionToken, { httpOnly: true, secure: false }); 
        
        // Responde ao Frontend que deu tudo certo e informa para onde redirecionar
        res.json({ success: true, role: usuarioEncontrado.role });

    } catch (error) {
        res.status(401).json({ error: 'Token do Google inválido ou expirado.' });
    }
});

// ==========================================
// GUARDIÃO DE ROTAS PRIVADAS (Controle de Papéis / RBAC)
// ==========================================
function verificarAcesso(rolePermitida) {
    return (req, res, next) => {
        // Pega o cookie que configuramos no login
        const token = req.cookies.session;
        
        if (!token) {
            return res.redirect('/negado.html'); // Sem cookie? Acesso negado.
        }

        try {
            // Tenta descriptografar o cookie
            const decodificado = jwt.verify(token, SECRET_KEY);
            
            // Verifica o papel. Se for admin, pode acessar a área de user também.
            if (decodificado.role === rolePermitida || decodificado.role === 'admin') { 
                next(); // Acesso Liberado: Entrega a página HTML
            } else {
                res.redirect('/negado.html'); // Logado, mas não tem o papel necessário
            }
        } catch (error) {
            res.redirect('/negado.html'); // Cookie adulterado ou vencido
        }
    };
}

// ==========================================
// ROTAS PROTEGIDAS (Só entregam o HTML se passar pelo Guardião)
// ==========================================
app.get('/usuario', verificarAcesso('user'), (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'usuario.html'));
});

app.get('/admin', verificarAcesso('admin'), (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// ==========================================
// ROTA DE LOGOUT
// ==========================================
app.post('/api/logout', (req, res) => {
    res.clearCookie('session'); // Destrói o cookie de segurança
    res.json({ success: true });
});

// Inicializa o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando e protegido em http://localhost:${PORT}`);
});