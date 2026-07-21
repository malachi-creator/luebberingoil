import { importCustomersCsvAction, importTanksCsvAction } from "@/app/actions";
import { AppShell } from "@/components/AppShell";
import { ImportForm } from "@/components/ImportForm";
import { requireOffice } from "@/lib/auth";

const customerSample = `accountCode,name,phone,email,creditLimit,arBalance,notes
HART-01,Hartmann Farms,555-0100,office@hartmann.example,25000,4200,Preferred account
MILL-02,Miller Ag Co,555-0142,,15000,0,`;

const tankSample = `accountCode,site,tank,productSku,capacity,current,reorderPercent,address,city,state,zip,accessNotes
HART-01,North Barn,Diesel #1,DSL2,1000,180,25,120 Farm Rd,Union,MO,63084,Gate code 4412
HART-01,North Barn,Gas tank,REG87,500,420,20,120 Farm Rd,Union,MO,63084,`;

export default async function ImportPage() {
  const user = await requireOffice();

  return (
    <AppShell
      user={user}
      title="CSV import"
      subtitle="Bring customer accounts and tank locations into ops from a spreadsheet export."
    >
      <div className="stack">
        <div className="empty">
          <strong style={{ color: "var(--text)" }}>Start with customers, then tanks</strong>
          <p style={{ margin: "0.4rem 0 0" }}>
            Import account rows first so tank rows can match on <code>accountCode</code>. Product
            SKUs must already exist in the price catalog.
          </p>
        </div>

        <div className="grid grid-2">
          <ImportForm
            title="Customers"
            description="Upsert by account code. Missing rows are skipped."
            columns="accountCode,name,phone,email,creditLimit,arBalance,notes"
            sample={customerSample}
            action={importCustomersCsvAction}
          />
          <ImportForm
            title="Tanks"
            description="Creates sites as needed and upserts tanks by site + tank name."
            columns="accountCode,site,tank,productSku,capacity,current,reorderPercent,address,city,state,zip,accessNotes"
            sample={tankSample}
            action={importTanksCsvAction}
          />
        </div>
      </div>
    </AppShell>
  );
}
