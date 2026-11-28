# Локальная база данных

Локальная разработка использует PostgreSQL 16 в Docker Compose. Это отдельная disposable-база для тестирования SQL; она не предназначена для реальных клиентских данных.

## Запуск

1. Установите Docker Desktop или Docker Engine с Compose plugin.
2. Создайте локальный файл окружения:

```bash
cp .env.example .env
```

3. Измените `POSTGRES_PASSWORD` в локальном `.env`.
4. Запустите базу:

```bash
docker compose up -d db
docker compose ps
```

Порт базы привязан только к loopback-интерфейсу хоста (`127.0.0.1`).

## Применение миграции

Миграция рассчитана на новую пустую PostgreSQL-базу. Пока в проекте нет production migration runner или таблицы версий миграций; не запускайте этот файл повторно поверх уже созданной схемы.

```bash
docker compose exec -T db sh -lc \
  'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < db/migrations/0001_identity_and_customer_account.sql
```

Затем выполните smoke-тесты:

```bash
docker compose exec -T db sh -lc \
  'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < db/tests/0001_identity_and_customer_account.test.sql
```

Тесты работают внутри транзакции и откатывают тестовые записи.

## Полезные команды

```bash
# Подключиться к psql
docker compose exec db sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

# Остановить контейнер, сохранив локальные данные
docker compose down

# Удалить контейнер И локальный volume с данными
docker compose down -v
```

Последняя команда необратимо удаляет локальную базу. Не используйте её с production-ресурсами.

## Безопасность

- `.env` не коммитится; в репозитории есть только пример локальных переменных.
- Не помещайте сюда настоящие пароли, OTP, токены, клиентские анкеты или сведения об аллергиях.
- Не открывайте PostgreSQL в публичный интернет.
- Production требует отдельной managed-базы в российском регионе, приватной сети, отдельных ролей БД, резервного копирования и проверенного восстановления.
