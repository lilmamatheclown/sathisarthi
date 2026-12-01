import '../server/envBoot';
import { hashPassword } from '../server/db';
import { store } from '../server/store';

function parseArg(flag: string): string {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1].trim() : '';
}

async function main() {
  const email = parseArg('--email').toLowerCase();
  const password = parseArg('--password');
  const displayName = parseArg('--name') || 'Platform Administrator';
  const roleArg = parseArg('--role') === 'moderator' ? 'moderator' : 'admin';

  if (!email || !email.includes('@') || !password || password.length < 10) {
    console.error(
      'Usage: npx tsx scripts/create-admin.ts --email admin@sathisarthi.in --password "<strong-min-10-char>" [--name "Owner"] [--role admin|moderator]'
    );
    process.exit(1);
  }

  const existing = await store.findUserRowByIdentifier(email);
  if (existing) {
    const res = await store.updateAdminUser(
      String(existing.id),
      {
        displayName,
        role: roleArg,
        newPassword: password,
        isDeleted: false,
      },
      'CLI-Provisioner'
    );
    console.log('Updated existing operator account:', res.user?.id, res.user?.email, res.user?.role);
    return;
  }

  const created = await store.createAdminUser(
    {
      displayName,
      email,
      password,
      role: roleArg,
      city: 'Bengaluru',
      kycStatus: 'KYC Verified',
      livenessCompleted: true,
      planKey: 'customer-patron',
      enquiriesRemaining: 100,
      enquiriesTotal: 100,
      whatsappOptIn: true,
    },
    'CLI-Provisioner'
  );

  if (created.conflict) {
    console.error('Conflict:', created.conflict);
    process.exit(1);
  }
  console.log('Provisioned new operator account:', created.user?.id, created.user?.email, created.user?.role);
  void hashPassword;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
