# Exportação Supabase - Documentação

## Estrutura de Arquivos

```
supabase/
├── config.toml                    # Configuração do projeto Supabase
├── seed.sql                       # Dados iniciais (seed)
├── EXPORT_README.md               # Este arquivo
├── migrations/
│   ├── 001_complete_schema.sql    # Schema completo (tabelas, funções, RLS)
│   └── 002_storage.sql            # Configuração de storage (exemplos)
└── functions/
    ├── analyze-chart/
    │   └── index.ts               # Edge function de análise de gráficos
    └── manage-users/
        └── index.ts               # Edge function de gerenciamento de usuários
```

## Descrição dos Arquivos

### 1. Migrations

#### `001_complete_schema.sql`
Contém:
- **Tipos (ENUMs)**: `app_role` (admin, user)
- **Tabelas**: 
  - `user_profiles` - Perfis de usuários
  - `user_roles` - Roles separadas (segurança)
- **Funções**:
  - `has_role()` - Verifica se usuário tem role
  - `get_user_role()` - Retorna role do usuário
  - `handle_new_user()` - Trigger para novos usuários
  - `update_updated_at_column()` - Atualiza timestamp
- **Triggers**:
  - `on_auth_user_created` - Cria perfil/role automaticamente
  - `update_user_profiles_updated_at` - Atualiza updated_at
- **RLS Policies**: Todas as políticas de segurança

#### `002_storage.sql`
Contém exemplos comentados de:
- Criação de buckets
- Políticas de acesso a arquivos

### 2. Edge Functions

#### `analyze-chart/index.ts`
Função de análise técnica de gráficos com:
- Sistema de validação de 18 pontos
- Análise de Fibonacci, RSI, MACD, Bollinger, Volume
- Recomendações CALL/PUT para 1min e 5min
- Sem recomendação de gale/martingale
- Validação pós-processamento rigorosa

#### `manage-users/index.ts`
Função de gerenciamento de usuários:
- CRUD de usuários (apenas admins)
- Atualização de perfis e roles
- Listagem de usuários

### 3. config.toml
Configuração das edge functions:
- `analyze-chart`: JWT habilitado (requer usuário autenticado)
- `manage-users`: JWT habilitado (protegido)

## Variáveis de Ambiente Necessárias

```env
SUPABASE_URL=https://xtmqtromvfzzgefzujxo.supabase.co
SUPABASE_ANON_KEY=<chave-anon-do-projeto>
SUPABASE_SERVICE_ROLE_KEY=<somente-no-servidor-nunca-no-repo>
GEMINI_API_KEY=<chave-do-google-ai-studio>
```

## Como Usar Esta Exportação

### 1. Criar Novo Projeto Supabase
```bash
npx supabase init
```

### 2. Copiar Arquivos
Copie os arquivos desta exportação para a pasta `supabase/` do novo projeto.

### 3. Executar Migrations
```bash
npx supabase db push
```

### 4. Deploy Edge Functions
```bash
npx supabase functions deploy analyze-chart
npx supabase functions deploy manage-users
```

### 5. Configurar Secrets
```bash
npx supabase secrets set GEMINI_API_KEY=<chave-do-google-ai-studio>
```

## Segurança

- ✅ RLS habilitado em todas as tabelas
- ✅ Roles em tabela separada (previne privilege escalation)
- ✅ Funções com SECURITY DEFINER
- ✅ Edge functions com validação de admin
- ✅ Service role key apenas no backend

## Admin Inicial

O usuário admin inicial deve ser criado pelo painel do Supabase Auth ou pela
função `manage-users`, com senha definida fora deste repositório. Nunca
registre senhas ou chaves em arquivos versionados.
