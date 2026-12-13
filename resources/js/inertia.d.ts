import type { Profile } from '@/types';

// Augments Inertia's shared page props so `usePage().props.profile` is typed
// everywhere without a cast. See @inertiajs/core's `InertiaConfig` docs.
declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            profile: Profile;
        };
    }
}
