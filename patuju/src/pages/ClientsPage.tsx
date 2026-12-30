import ClientFormDialog from '@/components/clients/ClientFormDialog';
import ClientPointsDialog from '@/components/clients/ClientPointsDialog';
import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import DataTable, { type DataTableColumn } from '@/components/ui/DataTable';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import { useAuth } from '@/context/AuthContext';
import { useClients } from '@/hooks/useClients';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { asApiError, type ValidationErrors } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import type { Client, ClientInput } from '@/types';
import { AlertCircle, Coins, Database, History, Pencil, Plus, RotateCcw, Search, Trash2, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type ClientStatus = 'active' | 'trashed';
type Confirmation = { kind: 'archive' | 'restore'; client: Client };
type Notice = { kind: 'success' | 'error'; message: string };

function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium' }).format(new Date(value));
}

export default function ClientsPage() {
  const { permissions } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ClientStatus>('active');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [formErrors, setFormErrors] = useState<ValidationErrors>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [pointsClient, setPointsClient] = useState<Client | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const debouncedSearch = useDebouncedValue(search);
  const params = useMemo(
    () => ({ q: debouncedSearch.trim(), status, page, perPage }),
    [debouncedSearch, status, page, perPage],
  );
  const { list, create, update, archive, restore } = useClients(params);

  const canCreate = permissions.createClients;
  const canUpdate = permissions.updateClients;
  const canDelete = permissions.deleteClients;
  const canRestore = permissions.restoreClients;

  const changePerPage = (next: number): void => {
    setPerPage(next);
    setPage(1);
  };

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const columns = useMemo<DataTableColumn<Client>[]>(
    () => [
      {
        key: 'name',
        header: 'Cliente',
        cell: (client) => (
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#4D4D4D]">{client.fullName}</p>
            <p className="truncate text-xs text-[#7a7a7a]">@{client.nick}</p>
          </div>
        ),
      },
      { key: 'ci', header: 'CI', cell: (client) => client.ci ?? '—' },
      {
        key: 'contact',
        header: 'Contacto',
        cell: (client) => (
          <div className="min-w-0">
            <p className="truncate text-sm">{client.email ?? '—'}</p>
            <p className="truncate text-xs text-[#7a7a7a]">{client.phone ?? 'Sin teléfono'}</p>
          </div>
        ),
      },
      {
        key: 'points',
        header: 'Puntos',
        cell: (client) => (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-[#4f8f1f] hover:bg-[#7AC143]/12"
            aria-label={`Ver puntos y movimientos de ${client.fullName}`}
            title="Ver historial de puntos"
            onClick={() => setPointsClient(client)}
          >
            <Coins className="h-4 w-4" aria-hidden="true" />
            {formatNumber(client.pointsBalance ?? 0)} pts
          </button>
        ),
      },
      {
        key: 'registered',
        header: 'Registrado',
        cell: (client) => <span className="text-xs">{formatDate(client.createdAt)}</span>,
      },
      {
        key: 'state',
        header: 'Estado',
        cell: (client) => (
          <Badge variant={client.deletedAt ? 'neutral' : 'green'}>
            {client.deletedAt ? 'Dado de baja' : 'Activo'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Acciones',
        cell: (client) => (
          <div className="table-actions">
            <button
              type="button"
              className="btn-icon"
              aria-label={`Historial de puntos de ${client.fullName}`}
              title="Historial de puntos"
              onClick={() => setPointsClient(client)}
            >
              <History className="h-4 w-4" aria-hidden="true" />
            </button>
            {status === 'active' && canUpdate && (
              <button
                type="button"
                className="btn-icon"
                aria-label={`Editar a ${client.fullName}`}
                title="Editar cliente"
                onClick={() => {
                  setEditing(client);
                  setFormErrors({});
                  setFormOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {status === 'active' && canDelete && (
              <button
                type="button"
                className="btn-icon btn-icon-danger"
                aria-label={`Dar de baja a ${client.fullName}`}
                title="Dar de baja"
                onClick={() => setConfirmation({ kind: 'archive', client })}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {status === 'trashed' && canRestore && (
              <button
                type="button"
                className="btn-icon"
                aria-label={`Restaurar a ${client.fullName}`}
                title="Restaurar"
                onClick={() => setConfirmation({ kind: 'restore', client })}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ),
      },
    ],
    [canDelete, canRestore, canUpdate, status],
  );

  const closeForm = (): void => {
    setFormOpen(false);
    setEditing(null);
    setFormErrors({});
  };

  const handleSave = async (input: ClientInput): Promise<void> => {
    setNotice(null);
    setFormErrors({});

    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, input });
        setNotice({ kind: 'success', message: 'Cliente actualizado en Club Ojitos.' });
      } else {
        await create.mutateAsync(input);
        setNotice({ kind: 'success', message: 'Cliente registrado en Club Ojitos.' });
      }
      closeForm();
    } catch (error) {
      const apiError = asApiError(error);
      if (apiError) setFormErrors(apiError.errors);
      setNotice({
        kind: 'error',
        message: apiError?.message ?? 'No pudimos guardar el cliente. Intentá nuevamente.',
      });
    }
  };

  const handleConfirmation = async (): Promise<void> => {
    if (!confirmation) return;

    setNotice(null);
    try {
      if (confirmation.kind === 'archive') {
        await archive.mutateAsync(confirmation.client.id);
        setNotice({ kind: 'success', message: 'Cliente dado de baja.' });
      } else {
        await restore.mutateAsync(confirmation.client.id);
        setNotice({ kind: 'success', message: 'Cliente restaurado.' });
      }
      setConfirmation(null);
    } catch (error) {
      const apiError = asApiError(error);
      setNotice({
        kind: 'error',
        message: apiError?.message ?? 'No pudimos completar la operación. Intentá nuevamente.',
      });
    }
  };

  const meta = list.data?.meta;
  const rows = list.data?.data ?? [];
  const pending = create.isPending || update.isPending || archive.isPending || restore.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        description="Fichas de socios registradas en Club Ojitos"
        actions={
          canCreate ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setEditing(null);
                setFormErrors({});
                setNotice(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nuevo cliente
            </button>
          ) : null
        }
      />

      {notice && (
        <div
          className={
            notice.kind === 'error'
              ? 'flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700'
              : 'flex items-center gap-2 rounded-xl border border-[#7AC143]/30 bg-[#7AC143]/10 p-3 text-sm text-[#3f6b1c]'
          }
          role={notice.kind === 'error' ? 'alert' : 'status'}
        >
          {notice.kind === 'error' && <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>{notice.message}</span>
        </div>
      )}

      <section aria-label="Resumen de clientes" className="grid gap-4 sm:grid-cols-3">
        <div className="patuju-card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[#4D4D4D]">{meta?.total ?? '—'}</p>
            <p className="text-xs text-[#7a7a7a]">
              {status === 'active' ? 'Clientes activos' : 'Clientes dados de baja'}
            </p>
          </div>
        </div>
        <div className="patuju-card p-4">
          <p className="text-2xl font-bold text-[#4D4D4D]">{rows.length}</p>
          <p className="text-xs text-[#7a7a7a]">Registros en esta página</p>
        </div>
        <div className="patuju-card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#4D4D4D]">Datos en vivo</p>
            <p className="text-xs text-[#7a7a7a]">Sincronizado con Club Ojitos</p>
          </div>
        </div>
      </section>

      <section className="patuju-card space-y-4 p-4 sm:p-5" aria-label="Filtros de clientes">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8a8a]"
            aria-hidden="true"
          />
          <label className="visually-hidden" htmlFor="clients-search">
            Buscar cliente
          </label>
          <input
            id="clients-search"
            type="search"
            className="field-control pl-10"
            placeholder="Buscar por nombre, nick o CI..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {(canDelete || canRestore) && (
          <div className="flex gap-2" role="group" aria-label="Estado de los clientes">
            <button
              type="button"
              className={status === 'active' ? 'filter-toggle filter-toggle-active' : 'filter-toggle'}
              aria-pressed={status === 'active'}
              onClick={() => setStatus('active')}
            >
              Activos
            </button>
            <button
              type="button"
              className={status === 'trashed' ? 'filter-toggle filter-toggle-active' : 'filter-toggle'}
              aria-pressed={status === 'trashed'}
              onClick={() => setStatus('trashed')}
            >
              Dados de baja
            </button>
          </div>
        )}
      </section>

      <section className="patuju-card overflow-hidden" aria-label="Listado de clientes">
        {list.isPending ? (
          <LoadingSkeleton rows={5} />
        ) : list.isError ? (
          <EmptyState
            icon={AlertCircle}
            title="No pudimos cargar los clientes"
            description="Revisá la conexión con Club Ojitos y volvé a intentar."
            action={
              <button type="button" className="btn-secondary" onClick={() => void list.refetch()}>
                Reintentar
              </button>
            }
          />
        ) : (
          <>
            <DataTable
              caption="Listado de clientes registrados"
              columns={columns}
              rows={rows}
              rowKey={(row) => row.id}
              empty={
                <EmptyState
                  title={status === 'trashed' ? 'No hay clientes dados de baja' : 'No encontramos clientes'}
                  description="Ajustá la búsqueda para ver otros resultados."
                />
              }
            />
            {meta && (
              <Pagination
                meta={meta}
                perPage={perPage}
                onPageChange={setPage}
                onPerPageChange={changePerPage}
              />
            )}
          </>
        )}
      </section>

      <ClientFormDialog
        open={formOpen}
        client={editing}
        errors={formErrors}
        submitting={pending}
        onClose={closeForm}
        onSave={(input) => void handleSave(input)}
      />

      <ClientPointsDialog client={pointsClient} onClose={() => setPointsClient(null)} />

      <ConfirmDialog
        open={confirmation !== null}
        title={confirmation?.kind === 'restore' ? 'Restaurar cliente' : 'Dar de baja cliente'}
        description={
          confirmation?.kind === 'restore'
            ? 'El cliente volverá a figurar entre los registros activos.'
            : 'El cliente quedará dado de baja. Solo un administrador podrá restaurarlo.'
        }
        confirmLabel={confirmation?.kind === 'restore' ? 'Restaurar' : 'Dar de baja'}
        danger={confirmation?.kind === 'archive'}
        onConfirm={() => void handleConfirmation()}
        onCancel={() => setConfirmation(null)}
      />
    </div>
  );
}
