# Front-End Design for OrbitCloud Landing Zone

## Architecture Comparison: React vs Angular

### React Stack (Recommended for Flexibility)

**Technology Stack:**
- **Framework**: Next.js 14 (App Router) or React 18 + Vite
- **Language**: TypeScript
- **UI Library**: shadcn/ui or Material-UI
- **State Management**: Zustand or Redux Toolkit
- **Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod
- **Routing**: Next.js App Router or React Router
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Testing**: Vitest + React Testing Library

**Pros:**
- Large ecosystem
- Flexible architecture
- Fast development
- Great for modern UI
- Easy to learn

**Cons:**
- More decisions to make
- Requires more setup

### Angular Stack (Recommended for Enterprise)

**Technology Stack:**
- **Framework**: Angular 17+
- **Language**: TypeScript
- **UI Library**: Angular Material or PrimeNG
- **State Management**: NgRx or Services
- **Data Fetching**: Angular HttpClient + RxJS
- **Forms**: Reactive Forms
- **Routing**: Angular Router
- **Styling**: Angular Material or Tailwind CSS
- **Charts**: ng2-charts or PrimeNG Charts
- **Testing**: Jasmine + Karma

**Pros:**
- Opinionated (less decisions)
- Built-in features (routing, forms, HTTP)
- Enterprise-ready
- Strong typing
- Dependency injection

**Cons:**
- Steeper learning curve
- More boilerplate
- Larger bundle size

## Recommended: React with Next.js

For this landing zone product, **React with Next.js** is recommended because:
- Faster development
- Better for modern UI/UX
- Easier to find developers
- Great for dashboard-style applications
- Excellent TypeScript support

## Code Structure

### React/Next.js Structure

```
web/
├── frontend/
│   ├── public/                    # Static assets
│   │   ├── images/
│   │   └── icons/
│   │
│   ├── src/
│   │   ├── app/                   # Next.js App Router (pages)
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   └── layout.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── components/
│   │   │   │   ├── provision/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── components/
│   │   │   │   ├── accounts/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── [id]/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── components/
│   │   │   │   ├── policies/
│   │   │   │   ├── security/
│   │   │   │   ├── costs/
│   │   │   │   └── settings/
│   │   │   ├── api/               # API routes (if using Next.js API)
│   │   │   └── layout.tsx         # Root layout
│   │   │
│   │   ├── components/            # Reusable components
│   │   │   ├── ui/               # Base UI components (shadcn)
│   │   │   │   ├── button.tsx
│   │   │   │   ├── card.tsx
│   │   │   │   ├── table.tsx
│   │   │   │   └── dialog.tsx
│   │   │   ├── layout/           # Layout components
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   └── Footer.tsx
│   │   │   ├── dashboard/        # Dashboard-specific
│   │   │   │   ├── StatsCard.tsx
│   │   │   │   ├── CloudProviderCard.tsx
│   │   │   │   └── ActivityFeed.tsx
│   │   │   ├── provision/       # Provisioning components
│   │   │   │   ├── ProvisionWizard.tsx
│   │   │   │   ├── CloudSelector.tsx
│   │   │   │   └── ResourceTypeSelector.tsx
│   │   │   ├── accounts/        # Account management
│   │   │   │   ├── AccountList.tsx
│   │   │   │   ├── AccountCard.tsx
│   │   │   │   └── AccountDetails.tsx
│   │   │   └── common/           # Common components
│   │   │       ├── LoadingSpinner.tsx
│   │   │       ├── ErrorBoundary.tsx
│   │   │       └── EmptyState.tsx
│   │   │
│   │   ├── lib/                  # Utilities and helpers
│   │   │   ├── api/             # API client
│   │   │   │   ├── client.ts
│   │   │   │   ├── aws.ts
│   │   │   │   ├── azure.ts
│   │   │   │   └── gcp.ts
│   │   │   ├── hooks/           # Custom React hooks
│   │   │   │   ├── useAccounts.ts
│   │   │   │   ├── useProvisioning.ts
│   │   │   │   └── useAuth.ts
│   │   │   ├── store/           # State management
│   │   │   │   ├── authStore.ts
│   │   │   │   ├── accountStore.ts
│   │   │   │   └── uiStore.ts
│   │   │   ├── utils/           # Utility functions
│   │   │   │   ├── formatters.ts
│   │   │   │   ├── validators.ts
│   │   │   │   └── constants.ts
│   │   │   └── types/           # TypeScript types
│   │   │       ├── account.ts
│   │   │       ├── provisioning.ts
│   │   │       └── api.ts
│   │   │
│   │   └── styles/              # Global styles
│   │       └── globals.css
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   └── next.config.js
│
└── README.md
```

### Angular Structure

```
web/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/            # Core module (singletons)
│   │   │   │   ├── services/
│   │   │   │   │   ├── api.service.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   └── aws.service.ts
│   │   │   │   ├── guards/
│   │   │   │   │   └── auth.guard.ts
│   │   │   │   └── interceptors/
│   │   │   │       └── auth.interceptor.ts
│   │   │   │
│   │   │   ├── shared/          # Shared module
│   │   │   │   ├── components/
│   │   │   │   │   ├── loading-spinner/
│   │   │   │   │   ├── error-message/
│   │   │   │   │   └── empty-state/
│   │   │   │   ├── pipes/
│   │   │   │   └── directives/
│   │   │   │
│   │   │   ├── features/        # Feature modules
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── dashboard.module.ts
│   │   │   │   │   ├── dashboard.component.ts
│   │   │   │   │   ├── dashboard-routing.module.ts
│   │   │   │   │   └── components/
│   │   │   │   │       ├── stats-card/
│   │   │   │   │       └── activity-feed/
│   │   │   │   │
│   │   │   │   ├── provision/
│   │   │   │   │   ├── provision.module.ts
│   │   │   │   │   ├── provision.component.ts
│   │   │   │   │   ├── components/
│   │   │   │   │   │   ├── provision-wizard/
│   │   │   │   │   │   └── cloud-selector/
│   │   │   │   │   └── services/
│   │   │   │   │       └── provision.service.ts
│   │   │   │   │
│   │   │   │   ├── accounts/
│   │   │   │   │   ├── accounts.module.ts
│   │   │   │   │   ├── accounts.component.ts
│   │   │   │   │   ├── account-detail/
│   │   │   │   │   │   └── account-detail.component.ts
│   │   │   │   │   └── services/
│   │   │   │   │       └── account.service.ts
│   │   │   │   │
│   │   │   │   ├── policies/
│   │   │   │   ├── security/
│   │   │   │   └── costs/
│   │   │   │
│   │   │   ├── layout/          # Layout components
│   │   │   │   ├── layout.component.ts
│   │   │   │   ├── sidebar/
│   │   │   │   ├── header/
│   │   │   │   └── footer/
│   │   │   │
│   │   │   └── app.component.ts
│   │   │   └── app-routing.module.ts
│   │   │
│   │   ├── assets/              # Static assets
│   │   ├── environments/        # Environment configs
│   │   └── styles/             # Global styles
│   │
│   ├── angular.json
│   ├── tsconfig.json
│   └── package.json
│
└── README.md
```

## Key Pages/Features

### 1. Dashboard Page
**Purpose**: Overview of all landing zones

**Components:**
- Multi-cloud status cards (AWS, Azure, GCP)
- Account/subscription/project counts
- Recent provisioning activities
- Cost summary
- Security alerts summary
- Quick actions

### 2. Provisioning Page
**Purpose**: Create new accounts/subscriptions/projects

**Components:**
- Cloud provider selector
- Resource type selector (Account/Subscription/Project)
- Configuration form
- Review and confirm
- Progress tracking

### 3. Accounts Management
**Purpose**: View and manage accounts

**Components:**
- Filterable table/list
- Account details view
- Status indicators
- Actions (view, edit, delete)
- Bulk operations

### 4. Policies Page
**Purpose**: Manage policies (SCPs, Azure Policies, Org Policies)

**Components:**
- Policy list with filters
- Policy editor
- Policy templates
- Compliance status
- Apply/remove policies

### 5. Security Dashboard
**Purpose**: Security monitoring

**Components:**
- Security findings
- Compliance scores
- Baseline status
- Remediation actions
- Audit logs

### 6. Cost Management
**Purpose**: Cost tracking and optimization

**Components:**
- Cost breakdown by cloud
- Cost trends (charts)
- Budget alerts
- Cost allocation
- Recommendations

## Component Design Patterns

### React Component Example Structure

```typescript
// components/dashboard/StatsCard.tsx
interface StatsCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export function StatsCard({ title, value, icon, trend, onClick }: StatsCardProps) {
  return (
    <Card onClick={onClick} className="cursor-pointer hover:shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
        {trend && (
          <div className={`text-sm ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

### Angular Component Example Structure

```typescript
// features/dashboard/components/stats-card/stats-card.component.ts
@Component({
  selector: 'app-stats-card',
  templateUrl: './stats-card.component.html',
  styleUrls: ['./stats-card.component.scss']
})
export class StatsCardComponent {
  @Input() title!: string;
  @Input() value!: number | string;
  @Input() icon!: string;
  @Input() trend?: { value: number; isPositive: boolean };
  @Output() cardClick = new EventEmitter<void>();
}
```

## State Management

### React (Zustand)

```typescript
// lib/store/accountStore.ts
import { create } from 'zustand';

interface Account {
  id: string;
  name: string;
  cloudProvider: 'aws' | 'azure' | 'gcp';
  status: string;
}

interface AccountStore {
  accounts: Account[];
  selectedAccount: Account | null;
  setAccounts: (accounts: Account[]) => void;
  selectAccount: (account: Account) => void;
  addAccount: (account: Account) => void;
}

export const useAccountStore = create<AccountStore>((set) => ({
  accounts: [],
  selectedAccount: null,
  setAccounts: (accounts) => set({ accounts }),
  selectAccount: (account) => set({ selectedAccount: account }),
  addAccount: (account) => set((state) => ({ 
    accounts: [...state.accounts, account] 
  })),
}));
```

### Angular (Services + RxJS)

```typescript
// features/accounts/services/account.service.ts
@Injectable({ providedIn: 'root' })
export class AccountService {
  private accounts$ = new BehaviorSubject<Account[]>([]);
  private selectedAccount$ = new BehaviorSubject<Account | null>(null);

  getAccounts(): Observable<Account[]> {
    return this.accounts$.asObservable();
  }

  getSelectedAccount(): Observable<Account | null> {
    return this.selectedAccount$.asObservable();
  }

  selectAccount(account: Account): void {
    this.selectedAccount$.next(account);
  }
}
```

## API Integration

### React (TanStack Query)

```typescript
// lib/hooks/useAccounts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';

export function useAccounts(cloudProvider?: string) {
  return useQuery({
    queryKey: ['accounts', cloudProvider],
    queryFn: () => apiClient.getAccounts(cloudProvider),
  });
}

export function useProvisionAccount() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: ProvisionRequest) => apiClient.provisionAccount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });
}
```

### Angular (Services + HttpClient)

```typescript
// core/services/api.service.ts
@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getAccounts(cloudProvider?: string): Observable<Account[]> {
    const params = cloudProvider ? { provider: cloudProvider } : {};
    return this.http.get<Account[]>('/api/v1/accounts', { params });
  }

  provisionAccount(data: ProvisionRequest): Observable<ProvisionResponse> {
    return this.http.post<ProvisionResponse>('/api/v1/provision', data);
  }
}
```

## Routing Structure

### React (Next.js App Router)

```
/                          → Dashboard
/login                     → Login page
/dashboard                 → Main dashboard
/provision                 → Provisioning wizard
  /provision/aws           → AWS provisioning
  /provision/azure         → Azure provisioning
  /provision/gcp           → GCP provisioning
/accounts                  → Account list
  /accounts/aws            → AWS accounts
  /accounts/azure           → Azure subscriptions
  /accounts/gcp            → GCP projects
  /accounts/[id]           → Account details
/policies                  → Policy management
  /policies/aws/scps       → AWS SCPs
  /policies/azure         → Azure Policies
  /policies/gcp           → GCP Org Policies
/security                  → Security dashboard
/costs                     → Cost management
/settings                  → Settings
```

### Angular (Router)

```typescript
// app-routing.module.ts
const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', component: DashboardComponent },
      { path: 'provision', loadChildren: () => import('./features/provision/provision.module').then(m => m.ProvisionModule) },
      { path: 'accounts', loadChildren: () => import('./features/accounts/accounts.module').then(m => m.AccountsModule) },
      { path: 'policies', loadChildren: () => import('./features/policies/policies.module').then(m => m.PoliciesModule) },
      { path: 'security', component: SecurityComponent },
      { path: 'costs', component: CostsComponent },
      { path: 'settings', component: SettingsComponent },
    ]
  }
];
```

## UI/UX Design Principles

### Design System
- **Color Scheme**: Professional blue/purple gradient
- **Typography**: Clear hierarchy (Inter or Roboto)
- **Spacing**: Consistent 8px grid
- **Components**: Modern, clean, accessible

### Key UI Patterns
1. **Cards**: For displaying account/resource information
2. **Tables**: For lists with sorting/filtering
3. **Wizards**: For multi-step provisioning
4. **Modals**: For confirmations and details
5. **Toast Notifications**: For success/error messages
6. **Charts**: For cost trends and metrics

### Responsive Design
- **Desktop**: Full feature set
- **Tablet**: Optimized layout
- **Mobile**: Essential features only

## Authentication Flow

```
User Login
    ↓
JWT Token Stored
    ↓
Protected Routes (Auth Guard)
    ↓
API Calls with Token
    ↓
Token Refresh (if needed)
```

## Real-Time Updates

### WebSocket Integration
- Provisioning status updates
- Security alerts
- Cost threshold notifications
- Policy compliance changes

## Performance Considerations

### React
- Code splitting with Next.js
- Image optimization
- Lazy loading components
- React Query caching

### Angular
- Lazy loading modules
- OnPush change detection
- Tree shaking
- AOT compilation

## Testing Strategy

### React
- Unit tests: Vitest
- Component tests: React Testing Library
- E2E tests: Playwright

### Angular
- Unit tests: Jasmine
- Component tests: Angular Testing Utilities
- E2E tests: Cypress or Protractor

## Deployment

### React (Next.js)
- **Build**: Static export or SSR
- **Hosting**: Vercel, Netlify, or S3+CloudFront
- **CI/CD**: GitHub Actions

### Angular
- **Build**: `ng build --prod`
- **Hosting**: S3+CloudFront, Azure Static Web Apps, or Firebase
- **CI/CD**: GitHub Actions or Azure DevOps

## Recommendation

**Use React with Next.js** because:
1. Faster development for dashboard-style apps
2. Better ecosystem for data visualization
3. Easier to find developers
4. Modern tooling and developer experience
5. Great TypeScript support
6. Excellent for API integration

## Next Steps

1. Choose framework (React recommended)
2. Set up project structure
3. Create base components
4. Implement authentication
5. Build dashboard
6. Add provisioning flow
7. Integrate with API

