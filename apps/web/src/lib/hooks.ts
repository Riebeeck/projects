import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type { CreateJobData } from './api'

export function useJobs() {
  return useQuery({
    queryKey: ['jobs'],
    queryFn: api.listJobs,
  })
}

export function useJob(id: string | undefined) {
  return useQuery({
    queryKey: ['jobs', id],
    queryFn: () => api.getJob(id!),
    enabled: !!id,
  })
}

export function useCreateJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateJobData) => api.createJob(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    },
  })
}

export function usePriceJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.priceJob(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['jobs', id] })
    },
  })
}

export function useBookJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; requested_date: string; requested_window: string; payment_method_id: string }) =>
      api.bookJob(id, data),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['jobs', id] })
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    },
  })
}

export function useUploadPhoto() {
  return useMutation({
    mutationFn: ({ jobId, file }: { jobId: string; file: File }) =>
      api.uploadPhoto(jobId, file),
  })
}

export function useCancelJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.cancelJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    },
  })
}
