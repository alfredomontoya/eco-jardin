import {
  archiveClient,
  createClient,
  listClients,
  restoreClient,
  updateClient,
  type ClientListParams,
} from '@/lib/clientsApi';
import type { ClientInput } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const clientsKey = ['clients'] as const;

export function useClients(params: ClientListParams) {
  const queryClient = useQueryClient();
  const invalidate = (): Promise<void> => queryClient.invalidateQueries({ queryKey: clientsKey });

  const list = useQuery({
    queryKey: [...clientsKey, params],
    queryFn: () => listClients(params),
    placeholderData: (previous) => previous,
  });

  const create = useMutation({ mutationFn: createClient, onSuccess: invalidate });
  const update = useMutation({
    mutationFn: ({ id, input }: { id: number; input: ClientInput }) => updateClient(id, input),
    onSuccess: invalidate,
  });
  const archive = useMutation({ mutationFn: archiveClient, onSuccess: invalidate });
  const restore = useMutation({ mutationFn: restoreClient, onSuccess: invalidate });

  return { list, create, update, archive, restore };
}
