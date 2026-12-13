CREATE TYPE "public"."esquema_cotizacion" AS ENUM('por_viaje', 'por_km', 'por_tonelada', 'por_unidad', 'consolidada');--> statement-breakpoint
CREATE TYPE "public"."estado_cotizacion" AS ENUM('borrador', 'enviada', 'aceptada', 'rechazada');--> statement-breakpoint
CREATE TYPE "public"."estado_viaje" AS ENUM('programado', 'en_transito', 'entregado', 'retrasado', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."rol" AS ENUM('admin', 'despacho', 'finanzas', 'operador');--> statement-breakpoint
CREATE TYPE "public"."tipo_gasto" AS ENUM('diesel', 'casetas', 'viaticos', 'maniobras', 'pension', 'reparacion', 'otro');--> statement-breakpoint
CREATE TABLE "clientes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"razon_social" text NOT NULL,
	"rfc" text,
	"ciudad" text,
	"segmento" text,
	"contacto" text,
	"telefono" text,
	"correo" text,
	"estatus" text DEFAULT 'cliente' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cotizaciones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"folio" text NOT NULL,
	"cliente_id" uuid NOT NULL,
	"origen" text NOT NULL,
	"destino" text NOT NULL,
	"tipo_carga" text,
	"esquema" "esquema_cotizacion" DEFAULT 'por_viaje' NOT NULL,
	"distancia_km" integer,
	"peso_ton" numeric(8, 2),
	"tarifa" numeric(14, 2) NOT NULL,
	"costo_estimado" numeric(14, 2),
	"vigencia" date,
	"estado" "estado_cotizacion" DEFAULT 'borrador' NOT NULL,
	"notas" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "empresas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"rfc" text,
	"color_principal" text DEFAULT '#f97316' NOT NULL,
	"logo_url" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "eventos_viaje" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"viaje_id" uuid NOT NULL,
	"estado" "estado_viaje" NOT NULL,
	"nota" text,
	"usuario_id" uuid,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gastos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"viaje_id" uuid NOT NULL,
	"tipo" "tipo_gasto" NOT NULL,
	"monto" numeric(14, 2) NOT NULL,
	"litros" numeric(10, 2),
	"fecha" date NOT NULL,
	"descripcion" text,
	"usuario_id" uuid,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "operadores" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"usuario_id" uuid,
	"nombre" text NOT NULL,
	"licencia" text,
	"licencia_vence" date,
	"telefono" text,
	"estatus" text DEFAULT 'disponible' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "remolques" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"numero" text NOT NULL,
	"tipo" text,
	"placas" text,
	"capacidad_ton" numeric(8, 2),
	"estatus" text DEFAULT 'disponible' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "unidades" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"numero_economico" text NOT NULL,
	"placas" text,
	"marca" text,
	"modelo" text,
	"anio" integer,
	"kilometraje" integer DEFAULT 0,
	"poliza" text,
	"poliza_vence" date,
	"estatus" text DEFAULT 'disponible' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"correo" text NOT NULL,
	"password_hash" text NOT NULL,
	"rol" "rol" DEFAULT 'despacho' NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_correo_unique" UNIQUE("correo")
);
--> statement-breakpoint
CREATE TABLE "viajes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"folio" text NOT NULL,
	"cliente_id" uuid NOT NULL,
	"cotizacion_id" uuid,
	"unidad_id" uuid,
	"remolque_id" uuid,
	"operador_id" uuid,
	"origen" text NOT NULL,
	"destino" text NOT NULL,
	"tipo_carga" text,
	"peso_ton" numeric(8, 2),
	"distancia_km" integer,
	"tarifa" numeric(14, 2) NOT NULL,
	"salida_programada" timestamp with time zone,
	"llegada_estimada" timestamp with time zone,
	"estado" "estado_viaje" DEFAULT 'programado' NOT NULL,
	"notas" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clientes" ADD CONSTRAINT "clientes_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cotizaciones" ADD CONSTRAINT "cotizaciones_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cotizaciones" ADD CONSTRAINT "cotizaciones_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "eventos_viaje" ADD CONSTRAINT "eventos_viaje_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "eventos_viaje" ADD CONSTRAINT "eventos_viaje_viaje_id_viajes_id_fk" FOREIGN KEY ("viaje_id") REFERENCES "public"."viajes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "eventos_viaje" ADD CONSTRAINT "eventos_viaje_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gastos" ADD CONSTRAINT "gastos_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gastos" ADD CONSTRAINT "gastos_viaje_id_viajes_id_fk" FOREIGN KEY ("viaje_id") REFERENCES "public"."viajes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gastos" ADD CONSTRAINT "gastos_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "operadores" ADD CONSTRAINT "operadores_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "operadores" ADD CONSTRAINT "operadores_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "remolques" ADD CONSTRAINT "remolques_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unidades" ADD CONSTRAINT "unidades_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viajes" ADD CONSTRAINT "viajes_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viajes" ADD CONSTRAINT "viajes_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viajes" ADD CONSTRAINT "viajes_cotizacion_id_cotizaciones_id_fk" FOREIGN KEY ("cotizacion_id") REFERENCES "public"."cotizaciones"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viajes" ADD CONSTRAINT "viajes_unidad_id_unidades_id_fk" FOREIGN KEY ("unidad_id") REFERENCES "public"."unidades"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viajes" ADD CONSTRAINT "viajes_remolque_id_remolques_id_fk" FOREIGN KEY ("remolque_id") REFERENCES "public"."remolques"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viajes" ADD CONSTRAINT "viajes_operador_id_operadores_id_fk" FOREIGN KEY ("operador_id") REFERENCES "public"."operadores"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "clientes_empresa_idx" ON "clientes" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "cotizaciones_empresa_idx" ON "cotizaciones" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "eventos_viaje_idx" ON "eventos_viaje" USING btree ("viaje_id");--> statement-breakpoint
CREATE INDEX "gastos_viaje_idx" ON "gastos" USING btree ("viaje_id");--> statement-breakpoint
CREATE INDEX "gastos_empresa_idx" ON "gastos" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "operadores_empresa_idx" ON "operadores" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "remolques_empresa_idx" ON "remolques" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "unidades_empresa_idx" ON "unidades" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "viajes_empresa_idx" ON "viajes" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "viajes_estado_idx" ON "viajes" USING btree ("empresa_id","estado");