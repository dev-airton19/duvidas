// api/perguntas.js
import { Pool } from 'pg';

// Configuração da conexão usando a variável de ambiente
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Necessário para conectar ao Railway via SSL
  }
});

export default async function handler(req, res) {
  // Configurar CORS para permitir que o front fale com o back (caso necessário)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  if (req.method === 'POST') {
    const { tema, pergunta } = req.body;

    // Validação simples
    if (!pergunta) {
      return res.status(400).json({ error: 'A pergunta é obrigatória' });
    }

    try {
      // Inserir no banco de dados
      const client = await pool.connect();
      const result = await client.query(
        'INSERT INTO perguntas (tema, pergunta) VALUES ($1, $2) RETURNING *',
        [tema, pergunta]
      );
      client.release(); // Libera a conexão

      return res.status(200).json(result.rows[0]);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao salvar a pergunta' });
    }
  } else {
    // Se tentarem acessar via GET ou outro método
    return res.status(405).json({ message: 'Método não permitido' });
  }
}