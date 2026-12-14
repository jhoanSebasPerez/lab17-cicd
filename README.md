# lab17 — Compound Interest API

REST API en **TypeScript + Express** que calcula el interés compuesto, desplegada en **AWS ECS Fargate** detrás de un **Application Load Balancer** mediante un pipeline de CI/CD con **GitHub Actions**.

---

## Fórmula

```
A = P × (1 + r/n)^(n×t)
```

| Parámetro | Descripción |
|---|---|
| `P` (`principal`) | Capital inicial (> 0) |
| `r` (`rate`) | Tasa anual en decimal (p. ej. `0.05` = 5 %, ≥ 0) |
| `n` (`timesCompounded`) | Períodos de capitalización por año (entero ≥ 1) |
| `t` (`years`) | Años de inversión (≥ 0) |

---

## Endpoints

### `GET /health`

Verifica que el servicio está disponible.

```json
// Response 200
{ "status": "ok" }
```

### `POST /compound-interest`

Calcula el monto final e interés generado.

**Body (JSON):**
```json
{
  "principal": 1000,
  "rate": 0.05,
  "timesCompounded": 12,
  "years": 10
}
```

**Response 200:**
```json
{
  "principal": 1000,
  "rate": 0.05,
  "timesCompounded": 12,
  "years": 10,
  "amount": 1647.01,
  "interest": 647.01
}
```

**Response 400** (validación fallida):
```json
{ "message": "Missing required field: principal" }
```

---

## Desarrollo local

```bash
# Instalar dependencias
npm ci

# Compilar TypeScript
npm run build

# Iniciar el servidor (puerto 8080 por defecto)
npm start

# Modo desarrollo con ts-node
npm run dev
```

**Prueba rápida:**
```bash
curl -X POST http://localhost:8080/compound-interest \
  -H 'Content-Type: application/json' \
  -d '{"principal":1000,"rate":0.05,"timesCompounded":12,"years":10}'
```

---

## Tests

```bash
# Ejecutar tests
npm test

# Tests con reporte de cobertura (umbral > 80 %)
npm run test:coverage
```

Los tests están en `tests/`:
- `compound.test.ts` — lógica pura de cálculo
- `validation.test.ts` — todas las ramas de validación
- `api.test.ts` — integración HTTP con supertest

---

## Lint

```bash
npm run lint
npm run lint:fix
```

---

## Docker

La imagen usa **multistage build** (Node 20 Alpine):

```bash
# Build
docker build -t compound-interest .

# Ejecutar
docker run -p 8080:8080 compound-interest

# Verificar
curl http://localhost:8080/health
```

---

## Pipelines CI/CD (GitHub Actions)

Los pipelines están divididos en dos workflows independientes con responsabilidades claramente separadas. Cada stage depende del anterior — si uno falla, la cadena se detiene.

### `ci-cd.yml` — Pipeline de aplicación

Disparado en cada push/PR. Los stages forman una cadena estrictamente lineal:

```
lint → build → test → security → sonar → deploy (solo en main)
```

| # | Stage | Descripción |
|---|---|---|
| 1 | **lint** | ESLint — análisis estático más rápido, falla antes de compilar |
| 2 | **build** | Compilación TypeScript + build de imagen Docker multistage — falla rápido si el código no compila |
| 3 | **test** | Jest con cobertura — falla si < 80 % en branches/functions/lines |
| 4 | **security** | `npm audit --audit-level=high` + Dependabot en `.github/dependabot.yml` |
| 5 | **sonar** | SonarCloud — quality gate de code smells y cobertura en código nuevo |
| 6 | **deploy** | Build + push imagen a ECR → actualiza la task definition de ECS → `update-service` *(solo en `main`)* |

> El stage `deploy` asume que la infraestructura ya existe (provisionada por `infra.yml`). Solo actualiza el servicio con la nueva imagen.

### `infra.yml` — Pipeline de infraestructura

Disparado cuando cambia algo en `infra/**` en `main`, o manualmente vía `workflow_dispatch`. Estrictamente lineal:

```
validate → plan → apply
```

| # | Stage | Descripción |
|---|---|---|
| 1 | **validate** | `terraform fmt -check` + `terraform validate` |
| 2 | **plan** | `terraform plan -out=tfplan` — genera y persiste el plan |
| 3 | **apply** | `terraform apply tfplan` — aplica exactamente el plan del stage anterior |

> El state de Terraform se persiste entre ejecuciones como GitHub Actions artifact (`terraform-state`).

### Secrets requeridos en GitHub

| Secret | Descripción |
|---|---|
| `AWS_ACCESS_KEY_ID` | Access key del usuario IAM de despliegue |
| `AWS_SECRET_ACCESS_KEY` | Secret access key del usuario IAM |
| `ECS_EXECUTION_ROLE_ARN` | ARN del role de ejecución de ECS (p. ej. `ecsTaskExecutionRole`) |
| `SONAR_TOKEN` | Token de autenticación de SonarCloud |

### Flujo de trabajo recomendado

```
Primera vez:
  1. Push a main con cambios en infra/ → infra.yml provisiona ECR + ALB + ECS
  2. Push a main con código → ci-cd.yml construye, prueba y despliega

Cambios de infra:
  → Editar infra/ → PR → merge a main → infra.yml actualiza infraestructura

Cambios de código:
  → Cualquier push → ci-cd.yml ejecuta los 5 stages de calidad
  → Merge a main → ci-cd.yml despliega (stage 6)
```

### SonarCloud

1. Crear proyecto en [sonarcloud.io](https://sonarcloud.io).
2. Reemplazar `<SONARCLOUD_ORG>` y `<SONARCLOUD_PROJECT_KEY>` en `sonar-project.properties`.
3. Añadir `SONAR_TOKEN` a los secrets del repositorio.

---

## Infraestructura (Terraform)

Despliega en **AWS ECS Fargate** usando la **VPC por defecto** y sin crear roles IAM.

```
internet ──► ALB (puerto 80) ──► ECS Fargate (puerto 8080, solo desde ALB)
```

**Recursos creados:**
- ECR (repositorio privado con scan on-push)
- Application Load Balancer + Target Group + Listener HTTP:80
- ECS Cluster + Task Definition + Service
- 2 Security Groups (ALB y Task)
- CloudWatch Log Group (retención 7 días)

**Despliegue manual:**

```bash
cd infra

# Copiar y rellenar variables
cp terraform.tfvars.example terraform.tfvars

# Inicializar y desplegar
terraform init
terraform apply

# Ver URL del servicio
terraform output alb_dns_name

# Destruir al terminar el lab
terraform destroy
```

> **Nota:** El execution role de ECS (`execution_role_arn`) debe existir previamente en la cuenta. El rol `ecsTaskExecutionRole` que AWS crea por defecto al usar ECS desde la consola ya funciona.
