# Sistema Web Gerenciador de Acervo para Livraria

Aplicação web full-stack desenvolvida como projeto acadêmico para o curso de **Análise e Desenvolvimento de Sistemas (Claretiano)**, voltada ao controle de catálogo, estoque e indicadores financeiros de uma livraria.

## Funcionalidades

- **CRUD Completo:** Cadastro, listagem, edição e exclusão de livros.
- **Busca Dinâmica:** Filtragem instantânea por título, autor, ISBN ou categoria.
- **Dashboard de Indicadores:** Cálculo automático de títulos cadastrados, total de exemplares, valor financeiro do acervo e alerta de estoque baixo ($\le 5$ unidades).
- **Segurança:** Uso de *Prepared Statements* (PDO) contra SQL Injection e sanitização de saída contra XSS.

## Tecnologias Utilizadas

- **Front-end:** HTML5, CSS3, JavaScript (ES6+ / Fetch API)
- **Back-end:** PHP 8+ (Arquitetura RESTful)
- **Banco de Dados:** MySQL / MariaDB

## Como Executar Localmente

1. Clone este repositório para a pasta pública do seu servidor local (`htdocs` no XAMPP ou `www` no Laragon/WAMP):
   ```bash
   git clone [https://github.com/SEU-USUARIO/sistema-acervo-livraria.git](https://github.com/SEU-USUARIO/sistema-acervo-livraria.git)
