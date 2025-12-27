# Meu Dinheiro 2.0

Sistema web completo de organização pessoal holística.

## Overview

O "Meu Dinheiro 2.0" é uma aplicação full-stack para gerenciamento pessoal que integra finanças, saúde física, saúde mental, espiritualidade e metas em uma única plataforma.

## Stack Tecnológico

### Backend
- Node.js com Express
- PostgreSQL + Prisma ORM
- JWT para autenticação
- bcrypt para hash de senhas

### Frontend
- React 18 com Vite
- TailwindCSS
- React Router
- Recharts para gráficos
- Lucide React para ícones

## Estrutura do Projeto

```
/backend
  /prisma - Schema e migrations
  /src
    /controllers - Lógica de negócio
    /middleware - Auth middleware
    /routes - Rotas da API
    /utils - Funções auxiliares
    server.js - Entrada do servidor

/frontend
  /src
    /components - Componentes React
    /pages - Páginas da aplicação
    /context - AuthContext
    /hooks - Custom hooks
    /services - API client
```

## Rodando o Projeto

O projeto usa dois processos:
1. Backend (porta 3001): API Express
2. Frontend (porta 5000): Vite dev server

## Credenciais Demo

- Email: demo@meu.dinheiro
- Senha: demo123

## Funcionalidades

1. **Dashboard** - Score geral e resumo de todas as áreas
2. **Finanças** - Controle de receitas e despesas
3. **Saúde Física** - Exercícios, água, peso, passos
4. **Saúde Mental** - Humor, estresse, sono, diário
5. **Espiritual** - Práticas como meditação, oração
6. **Metas** - Definição e acompanhamento de objetivos

## API Endpoints

- POST /api/auth/register - Registro
- POST /api/auth/login - Login
- GET /api/dashboard - Dashboard principal
- GET/POST /api/transactions - Transações
- GET/POST /api/health - Registros de saúde
- GET/POST /api/mental - Registros mentais
- GET/POST /api/spiritual - Registros espirituais
- GET/POST/PUT/DELETE /api/goals - Metas
