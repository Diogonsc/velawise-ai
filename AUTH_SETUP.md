# Configuração do Sistema de Autenticação

Este documento descreve como configurar o sistema de autenticação e gerenciamento de usuários.

## 📋 Pré-requisitos

1. Projeto Supabase configurado
2. Variáveis de ambiente configuradas no `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

## 🗄️ Configuração do Banco de Dados

### 1. Executar a Migration

Execute a migration SQL no Supabase para criar a tabela de perfis de usuário:

```bash
# Via Supabase CLI
supabase db push

# Ou execute manualmente o arquivo:
# supabase/migrations/001_create_users_table.sql
```

### 2. Criar o Primeiro Usuário Admin

Após executar a migration, você precisa criar o primeiro usuário admin manualmente:

1. Acesse o Dashboard do Supabase
2. Vá em Authentication > Users
3. Crie um novo usuário manualmente
4. Execute o seguinte SQL no SQL Editor do Supabase:

```sql
-- Substitua 'SEU_USER_ID_AQUI' pelo ID do usuário criado
UPDATE public.user_profiles
SET role = 'admin'
WHERE id = 'SEU_USER_ID_AQUI';
```

## 🔧 Configuração das Edge Functions

### 1. Configurar Variáveis de Ambiente

No Dashboard do Supabase, vá em:
- Settings > Edge Functions > Secrets

Adicione a variável:
- `SUPABASE_SERVICE_ROLE_KEY` (encontrada em Settings > API > service_role key)

### 2. Deploy das Functions

```bash
# Deploy da função de gerenciamento de usuários
supabase functions deploy manage-users
```

## 🚀 Funcionalidades Implementadas

### ✅ Autenticação
- **Login**: Página de login com validação de formulário
- **Logout**: Botão de logout no menu do usuário
- **Proteção de Rotas**: Rotas protegidas que requerem autenticação

### ✅ Gerenciamento de Usuários (Admin)
- **Criar Usuário**: Admin pode criar novos usuários
- **Editar Usuário**: Admin pode editar informações e roles dos usuários
- **Excluir Usuário**: Admin pode excluir usuários (exceto a si mesmo)
- **Tabela de Usuários**: Visualização de todos os usuários cadastrados

### ✅ Sistema de Roles
- **Admin**: Acesso completo ao sistema, incluindo gerenciamento de usuários
- **User**: Acesso padrão ao sistema

## 📁 Estrutura de Arquivos

```
src/
├── contexts/
│   └── AuthContext.tsx          # Contexto de autenticação
├── components/
│   ├── ProtectedRoute.tsx        # Componente para proteger rotas
│   └── Header.tsx               # Header com menu de usuário
├── pages/
│   ├── Login.tsx                # Página de login
│   └── AdminDashboard.tsx      # Dashboard de gerenciamento de usuários
└── integrations/
    └── supabase/
        └── types.ts             # Tipos TypeScript do Supabase

supabase/
├── migrations/
│   └── 001_create_users_table.sql  # Migration do banco de dados
└── functions/
    └── manage-users/
        └── index.ts             # Edge Function para gerenciar usuários
```

## 🔐 Segurança

- **Row Level Security (RLS)**: Implementado na tabela `user_profiles`
- **Edge Functions**: Operações administrativas são feitas via Edge Functions com validação de permissões
- **Proteção de Rotas**: Rotas administrativas verificam se o usuário é admin
- **Validação de Formulários**: Validação client-side e server-side

## 🎯 Rotas Disponíveis

- `/` - Página inicial (pública)
- `/login` - Página de login (pública)
- `/admin` - Dashboard de gerenciamento de usuários (requer admin)

## 📝 Notas Importantes

1. O primeiro usuário admin deve ser criado manualmente via SQL
2. A Edge Function `manage-users` requer a variável `SUPABASE_SERVICE_ROLE_KEY`
3. Usuários não podem excluir a si mesmos
4. A role padrão para novos usuários é `user`
