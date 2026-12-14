<?php
declare(strict_types=1);

require_once 'config.php';

$pdo = getConnection();
$method = $_SERVER['REQUEST_METHOD'];

function sendResponse(int $code, array $data): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    switch ($method) {
        case 'GET':
            // Busca livro específico por ID
            if (isset($_GET['id'])) {
                $id = filter_var($_GET['id'], FILTER_VALIDATE_INT);
                if (!$id) {
                    sendResponse(400, ['status' => 'error', 'message' => 'ID inválido.']);
                }

                $stmt = $pdo->prepare("SELECT * FROM livros WHERE id = :id");
                $stmt->execute([':id' => $id]);
                $livro = $stmt->fetch();

                if (!$livro) {
                    sendResponse(404, ['status' => 'error', 'message' => 'Livro não encontrado.']);
                }

                sendResponse(200, ['status' => 'success', 'data' => $livro]);
            }

            // Listagem com filtro opcional (busca dinâmica)
            $busca = trim($_GET['busca'] ?? '');
            if ($busca !== '') {
                $termo = "%{$busca}%";
                $stmt = $pdo->prepare(
                    "SELECT * FROM livros 
                     WHERE titulo LIKE :t OR autor LIKE :a OR isbn LIKE :i OR categoria LIKE :c 
                     ORDER BY id DESC"
                );
                $stmt->execute([
                    ':t' => $termo,
                    ':a' => $termo,
                    ':i' => $termo,
                    ':c' => $termo
                ]);
            } else {
                $stmt = $pdo->query("SELECT * FROM livros ORDER BY id DESC");
            }
            $livros = $stmt->fetchAll();

            // Indicadores do Dashboard
            $statsStmt = $pdo->query(
                "SELECT 
                    COUNT(*) AS total_titulos,
                    COALESCE(SUM(quantidade), 0) AS total_exemplares,
                    COALESCE(SUM(preco * quantidade), 0) AS valor_total_acervo,
                    COALESCE(SUM(CASE WHEN quantidade <= 5 THEN 1 ELSE 0 END), 0) AS estoque_baixo
                 FROM livros"
            );
            $indicadores = $statsStmt->fetch();

            sendResponse(200, [
                'status' => 'success',
                'data' => $livros,
                'indicadores' => $indicadores
            ]);
            break;

        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            if (!is_array($input)) {
                sendResponse(400, ['status' => 'error', 'message' => 'Corpo da requisição inválido.']);
            }

            $titulo    = trim($input['titulo'] ?? '');
            $autor     = trim($input['autor'] ?? '');
            $isbn      = trim($input['isbn'] ?? '');
            $categoria = trim($input['categoria'] ?? '');
            $preco     = filter_var($input['preco'] ?? null, FILTER_VALIDATE_FLOAT);
            $quantidade = filter_var($input['quantidade'] ?? null, FILTER_VALIDATE_INT);

            if ($titulo === '' || $autor === '' || $isbn === '' || $categoria === '' || $preco === false || $preco < 0 || $quantidade === false || $quantidade < 0) {
                sendResponse(422, ['status' => 'error', 'message' => 'Preencha todos os campos obrigatórios com valores válidos.']);
            }

            $sql = "INSERT INTO livros (titulo, autor, isbn, categoria, preco, quantidade) 
                    VALUES (:titulo, :autor, :isbn, :categoria, :preco, :quantidade)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':titulo'     => $titulo,
                ':autor'      => $autor,
                ':isbn'       => $isbn,
                ':categoria'  => $categoria,
                ':preco'      => $preco,
                ':quantidade' => $quantidade
            ]);

            sendResponse(201, [
                'status' => 'success',
                'message' => 'Livro cadastrado com sucesso!',
                'id' => $pdo->lastInsertId()
            ]);
            break;

        case 'PUT':
            $input = json_decode(file_get_contents('php://input'), true);
            $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

            if (!$id) {
                sendResponse(400, ['status' => 'error', 'message' => 'ID do livro é obrigatório para atualização.']);
            }

            $titulo     = trim($input['titulo'] ?? '');
            $autor      = trim($input['autor'] ?? '');
            $isbn       = trim($input['isbn'] ?? '');
            $categoria  = trim($input['categoria'] ?? '');
            $preco      = filter_var($input['preco'] ?? null, FILTER_VALIDATE_FLOAT);
            $quantidade = filter_var($input['quantidade'] ?? null, FILTER_VALIDATE_INT);

            if ($titulo === '' || $autor === '' || $isbn === '' || $categoria === '' || $preco === false || $preco < 0 || $quantidade === false || $quantidade < 0) {
                sendResponse(422, ['status' => 'error', 'message' => 'Dados inválidos para atualização.']);
            }

            $sql = "UPDATE livros 
                    SET titulo = :titulo, autor = :autor, isbn = :isbn, categoria = :categoria, preco = :preco, quantidade = :quantidade 
                    WHERE id = :id";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':titulo'     => $titulo,
                ':autor'      => $autor,
                ':isbn'       => $isbn,
                ':categoria'  => $categoria,
                ':preco'      => $preco,
                ':quantidade' => $quantidade,
                ':id'         => $id
            ]);

            sendResponse(200, ['status' => 'success', 'message' => 'Livro atualizado com sucesso!']);
            break;

        case 'DELETE':
            $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
            if (!$id) {
                sendResponse(400, ['status' => 'error', 'message' => 'ID inválido para exclusão.']);
            }

            $stmt = $pdo->prepare("DELETE FROM livros WHERE id = :id");
            $stmt->execute([':id' => $id]);

            if ($stmt->rowCount() === 0) {
                sendResponse(404, ['status' => 'error', 'message' => 'Livro não encontrado.']);
            }

            sendResponse(200, ['status' => 'success', 'message' => 'Livro removido do acervo!']);
            break;

        default:
            sendResponse(405, ['status' => 'error', 'message' => 'Método HTTP não permitido.']);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        sendResponse(409, ['status' => 'error', 'message' => 'Já existe um livro cadastrado com este ISBN.']);
    }
    sendResponse(500, ['status' => 'error', 'message' => 'Erro interno no servidor: ' . $e->getMessage()]);
}
