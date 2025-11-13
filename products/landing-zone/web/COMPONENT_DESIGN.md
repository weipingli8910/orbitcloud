# Component Design Details

## Core Components Breakdown

### 1. Dashboard Components

#### CloudProviderCard (React)
```typescript
// Displays status for one cloud provider
interface CloudProviderCardProps {
  provider: 'aws' | 'azure' | 'gcp';
  accountCount: number;
  status: 'healthy' | 'warning' | 'error';
  lastSync: Date;
}
```

#### StatsOverview (React)
```typescript
// Overview statistics
interface StatsOverviewProps {
  totalAccounts: number;
  totalCost: number;
  securityFindings: number;
  complianceScore: number;
}
```

#### ActivityFeed (React)
```typescript
// Recent activities
interface Activity {
  id: string;
  type: 'provision' | 'update' | 'delete';
  resource: string;
  cloudProvider: string;
  timestamp: Date;
  user: string;
}
```

### 2. Provisioning Components

#### ProvisionWizard (React)
```typescript
// Multi-step wizard
Steps:
1. Select Cloud Provider
2. Select Resource Type
3. Configure Details
4. Review & Confirm
5. Progress Tracking
```

#### CloudSelector (React)
```typescript
// Cloud provider selection
interface CloudOption {
  id: 'aws' | 'azure' | 'gcp';
  name: string;
  icon: ReactNode;
  enabled: boolean;
}
```

#### ResourceConfigForm (React)
```typescript
// Dynamic form based on cloud provider
interface FormConfig {
  fields: FormField[];
  validation: ZodSchema;
  defaults: Record<string, any>;
}
```

### 3. Account Management Components

#### AccountTable (React)
```typescript
// Filterable, sortable table
Features:
- Filter by cloud provider
- Filter by status
- Sort by name, date, cost
- Bulk actions
- Export to CSV
```

#### AccountCard (React)
```typescript
// Card view of account
Displays:
- Account name/ID
- Cloud provider badge
- Status indicator
- Quick stats
- Actions menu
```

#### AccountDetails (React)
```typescript
// Detailed account view
Tabs:
- Overview
- Resources
- Security
- Costs
- Policies
- Activity Log
```

### 4. Policy Management Components

#### PolicyList (React)
```typescript
// List of policies
Features:
- Filter by type
- Filter by status
- Search
- Create/Edit/Delete
- Apply to resources
```

#### PolicyEditor (React)
```typescript
// Policy editor with syntax highlighting
Features:
- JSON/YAML editor
- Validation
- Preview
- Templates
- Version history
```

### 5. Security Components

#### SecurityFindings (React)
```typescript
// Security findings display
Features:
- Filter by severity
- Filter by cloud provider
- Group by category
- Remediation actions
- Export reports
```

#### ComplianceDashboard (React)
```typescript
// Compliance overview
Displays:
- Compliance scores by framework
- Trend charts
- Failed checks
- Remediation progress
```

## Data Flow Architecture

### React (Recommended)

```
User Action
    ↓
Component Event Handler
    ↓
Custom Hook (useProvisionAccount)
    ↓
TanStack Query Mutation
    ↓
API Client
    ↓
Backend API
    ↓
Response
    ↓
Update Zustand Store
    ↓
React Query Cache
    ↓
Component Re-render
```

### Angular

```
User Action
    ↓
Component Method
    ↓
Service Method
    ↓
HTTP Client
    ↓
Backend API
    ↓
Response
    ↓
RxJS Observable
    ↓
Component Subscription
    ↓
Template Update
```

## API Client Structure

### React

```typescript
// lib/api/client.ts
class ApiClient {
  private baseURL = process.env.NEXT_PUBLIC_API_URL;
  
  async getAccounts(provider?: string): Promise<Account[]> {
    const response = await fetch(`${this.baseURL}/api/v1/accounts${provider ? `?provider=${provider}` : ''}`, {
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
      },
    });
    return response.json();
  }
  
  async provisionAccount(data: ProvisionRequest): Promise<ProvisionResponse> {
    const response = await fetch(`${this.baseURL}/api/v1/provision`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.getToken()}`,
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }
}
```

### Angular

```typescript
// core/services/api.service.ts
@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseURL = environment.apiUrl;
  
  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}
  
  getAccounts(provider?: string): Observable<Account[]> {
    const params = provider ? { provider } : {};
    return this.http.get<Account[]>(`${this.baseURL}/api/v1/accounts`, { params });
  }
  
  provisionAccount(data: ProvisionRequest): Observable<ProvisionResponse> {
    return this.http.post<ProvisionResponse>(
      `${this.baseURL}/api/v1/provision`,
      data
    );
  }
}
```

## State Management Patterns

### React: Zustand Stores

```typescript
// lib/store/authStore.ts
interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

// lib/store/uiStore.ts
interface UIStore {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}
```

### Angular: Services + RxJS

```typescript
// core/services/auth.service.ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();
  
  login(email: string, password: string): Observable<User> {
    return this.http.post<AuthResponse>('/api/v1/auth/login', { email, password })
      .pipe(
        tap(response => {
          this.setToken(response.token);
          this.userSubject.next(response.user);
        })
      );
  }
}
```

## Form Handling

### React: React Hook Form + Zod

```typescript
// components/provision/ProvisionForm.tsx
const schema = z.object({
  accountName: z.string().min(3).max(50),
  email: z.string().email(),
  cloudProvider: z.enum(['aws', 'azure', 'gcp']),
  accountType: z.enum(['workload', 'security', 'sandbox']),
});

type FormData = z.infer<typeof schema>;

export function ProvisionForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  
  const onSubmit = (data: FormData) => {
    // Handle submission
  };
}
```

### Angular: Reactive Forms

```typescript
// features/provision/provision.component.ts
export class ProvisionComponent {
  form = this.fb.group({
    accountName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    cloudProvider: ['', Validators.required],
    accountType: ['', Validators.required],
  });
  
  constructor(private fb: FormBuilder) {}
}
```

## Styling Approach

### React: Tailwind CSS + shadcn/ui

```typescript
// Using Tailwind utility classes
<Card className="p-6 shadow-lg hover:shadow-xl transition-shadow">
  <CardHeader className="pb-4">
    <CardTitle className="text-2xl font-bold">Accounts</CardTitle>
  </CardHeader>
  <CardContent>
    {/* Content */}
  </CardContent>
</Card>
```

### Angular: Angular Material + Custom SCSS

```html
<!-- Using Angular Material -->
<mat-card class="account-card">
  <mat-card-header>
    <mat-card-title>Accounts</mat-card-title>
  </mat-card-header>
  <mat-card-content>
    <!-- Content -->
  </mat-card-content>
</mat-card>
```

## File Organization Best Practices

### React
- Co-locate components with their styles
- Group by feature, not by type
- Use index.ts for clean imports
- Keep components small and focused

### Angular
- One component per file
- Feature modules for related components
- Shared module for common components
- Lazy loading for feature modules

## Performance Optimizations

### React
- React.memo for expensive components
- useMemo/useCallback for expensive computations
- Code splitting with dynamic imports
- Image optimization with next/image

### Angular
- OnPush change detection strategy
- TrackBy functions for *ngFor
- Lazy loading modules
- AOT compilation

## Accessibility

Both frameworks should implement:
- ARIA labels
- Keyboard navigation
- Screen reader support
- Color contrast compliance
- Focus management

## Recommended Stack Summary

**React with Next.js** is recommended for:
- Faster development
- Better developer experience
- Modern tooling
- Great TypeScript support
- Excellent for dashboards

**Angular** is recommended if:
- Team already knows Angular
- Need enterprise-grade structure
- Want built-in features
- Prefer opinionated framework

