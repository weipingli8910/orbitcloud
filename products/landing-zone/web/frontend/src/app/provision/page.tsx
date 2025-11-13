'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProvisionAccount } from '@/lib/hooks/useAccounts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Cloud, Loader2 } from 'lucide-react';

const provisionSchema = z.object({
  accountName: z.string().min(3).max(50),
  email: z.string().email(),
  cloudProvider: z.enum(['aws', 'azure', 'gcp']),
  accountType: z.enum(['workload', 'security', 'shared-services', 'sandbox']),
  region: z.string().optional(),
});

type ProvisionFormData = z.infer<typeof provisionSchema>;

export default function ProvisionPage() {
  const router = useRouter();
  const provisionMutation = useProvisionAccount();
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProvisionFormData>({
    resolver: zodResolver(provisionSchema),
    defaultValues: {
      cloudProvider: 'aws',
      accountType: 'workload',
    },
  });

  const selectedProvider = watch('cloudProvider');

  const onSubmit = async (data: ProvisionFormData) => {
    try {
      const response = await provisionMutation.mutateAsync(data);
      router.push(`/provision/status/${response.requestId}`);
    } catch (error) {
      console.error('Provisioning failed:', error);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Provision New Account</h1>
        <p className="text-muted-foreground">
          Create a new account, subscription, or project
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Configuration</CardTitle>
          <CardDescription>
            Fill in the details to provision a new cloud resource
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Cloud Provider */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Cloud Provider
              </label>
              <div className="grid grid-cols-3 gap-4">
                {(['aws', 'azure', 'gcp'] as const).map((provider) => (
                  <label
                    key={provider}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedProvider === provider
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <input
                      type="radio"
                      value={provider}
                      {...register('cloudProvider')}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <Cloud className="h-8 w-8 mx-auto mb-2" />
                      <div className="font-medium">{provider.toUpperCase()}</div>
                    </div>
                  </label>
                ))}
              </div>
              {errors.cloudProvider && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.cloudProvider.message}
                </p>
              )}
            </div>

            {/* Account Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Account Name
              </label>
              <input
                type="text"
                {...register('accountName')}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="e.g., dev-workload-01"
              />
              {errors.accountName && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.accountName.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>
              <input
                type="email"
                {...register('email')}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="account@example.com"
              />
              {errors.email && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Account Type */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Account Type
              </label>
              <select
                {...register('accountType')}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="workload">Workload</option>
                <option value="security">Security</option>
                <option value="shared-services">Shared Services</option>
                <option value="sandbox">Sandbox</option>
              </select>
            </div>

            {/* Region (optional) */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Region (Optional)
              </label>
              <input
                type="text"
                {...register('region')}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="us-east-1"
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={provisionMutation.isPending}
                className="flex-1"
              >
                {provisionMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Provisioning...
                  </>
                ) : (
                  'Provision Account'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

