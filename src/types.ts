declare module '@yandex/ymaps3-types/import' {
    interface Import {
        (pkg: 'ymaps3-spinner'): Promise<typeof import('./index')>;
    }
}

export {};
