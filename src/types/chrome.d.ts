export {};

declare global {
  namespace chrome {
    namespace storage {
      interface StorageChange {
        oldValue?: unknown;
        newValue?: unknown;
      }

      interface StorageArea {
        get(
          keys?: string | string[] | Record<string, unknown> | null,
          callback?: (items: Record<string, unknown>) => void
        ): Promise<Record<string, unknown>>;
        set(items: Record<string, unknown>, callback?: () => void): Promise<void>;
        remove(keys: string | string[], callback?: () => void): Promise<void>;
        clear(callback?: () => void): Promise<void>;
      }

      const local: StorageArea;
      const onChanged: {
        addListener(
          callback: (changes: Record<string, StorageChange>, areaName: string) => void
        ): void;
        removeListener(
          callback: (changes: Record<string, StorageChange>, areaName: string) => void
        ): void;
      };
    }

    namespace tabs {
      interface Tab {
        id?: number;
        url?: string;
        title?: string;
        favIconUrl?: string;
        active?: boolean;
      }

      interface QueryInfo {
        active?: boolean;
        currentWindow?: boolean;
      }

      interface CreateProperties {
        url?: string;
        active?: boolean;
      }

      function query(queryInfo: QueryInfo): Promise<Tab[]>;
      function create(createProperties: CreateProperties): Promise<Tab>;
    }

    namespace runtime {
      const lastError: { message?: string } | undefined;
      function getURL(path: string): string;
      const onInstalled: {
        addListener: (callback: (details: { reason: string }) => void) => void;
      };
    }
  }
}
