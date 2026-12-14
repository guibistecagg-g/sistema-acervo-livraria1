CREATE DATABASE IF NOT EXISTS livraria_acervo
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE livraria_acervo;

CREATE TABLE IF NOT EXISTS livros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    autor VARCHAR(255) NOT NULL,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    categoria VARCHAR(100) NOT NULL,
    preco DECIMAL(10, 2) NOT NULL CHECK (preco >= 0),
    quantidade INT NOT NULL DEFAULT 0 CHECK (quantidade >= 0),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_titulo ON livros(titulo);
CREATE INDEX idx_autor ON livros(autor);
CREATE INDEX idx_categoria ON livros(categoria);

-- Dados iniciais para teste do Dashboard e da listagem
INSERT INTO livros (titulo, autor, isbn, categoria, preco, quantidade) VALUES
('Clean Code: A Handbook of Agile Software Craftsmanship', 'Robert C. Martin', '978-0132350884', 'Tecnologia', 189.90, 12),
('O Programador Pragmático', 'Andrew Hunt, David Thomas', '978-8577807000', 'Tecnologia', 145.00, 3),
('Dom Casmurro', 'Machado de Assis', '978-8535910663', 'Literatura Brasileira', 42.50, 25),
('1984', 'George Orwell', '978-8535914849', 'Ficção Científica', 54.90, 4),
('Arquitetura Limpa', 'Robert C. Martin', '978-8550804606', 'Tecnologia', 119.90, 8);
