
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

const formSchema = z.object({
  searchTerm: z.string().min(1, {
    message: 'Digite um termo para buscar.',
  }),
});

interface ProductSearchFormProps {
  onSearch: (searchTerm: string) => void;
  isSearching: boolean;
}

export const ProductSearchForm: React.FC<ProductSearchFormProps> = ({
  onSearch,
  isSearching,
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      searchTerm: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onSearch(values.searchTerm);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-2">
        <FormField
          control={form.control}
          name="searchTerm"
          render={({ field }) => (
            <FormItem className="flex-grow">
              <FormLabel className="sr-only">Buscar Produto</FormLabel>
              <FormControl>
                <Input placeholder="Buscar por nome ou código..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSearching}>
          <Search className="mr-2 h-4 w-4" />
          {isSearching ? 'Buscando...' : 'Buscar'}
        </Button>
      </form>
    </Form>
  );
};
