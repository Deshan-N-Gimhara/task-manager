import { NextRequest, NextResponse } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';

// Force dynamic — never pre-render this route
export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    // Lazy-import admin SDK so it doesn't run at build time
    const { getAdminDb } = await import('@/lib/firebase-admin');
    const adminDb = getAdminDb();

    const { token } = await params;
    const body = await request.json();
    const { userId, email, displayName } = body;

    if (!userId || !email) {
      return NextResponse.json({ error: 'Missing user data' }, { status: 400 });
    }

    // Search all workspaces for this invite token
    const workspacesSnap = await adminDb.collection('workspaces').get();

    let foundWorkspaceId: string | null = null;

    for (const wsDoc of workspacesSnap.docs) {
      const inviteRef = adminDb
        .collection('workspaces')
        .doc(wsDoc.id)
        .collection('inviteLinks')
        .doc(token);

      const inviteSnap = await inviteRef.get();

      if (inviteSnap.exists) {
        const inviteData = inviteSnap.data();

        if (inviteData?.revoked) {
          return NextResponse.json({ error: 'This invite link has been revoked' }, { status: 400 });
        }

        if (inviteData?.expiresAt && inviteData.expiresAt.toDate() < new Date()) {
          return NextResponse.json({ error: 'This invite link has expired' }, { status: 400 });
        }

        // Check if already a member
        const memberRef = adminDb
          .collection('workspaces')
          .doc(wsDoc.id)
          .collection('members')
          .doc(userId);

        const memberSnap = await memberRef.get();

        if (memberSnap.exists) {
          return NextResponse.json({
            workspaceId: wsDoc.id,
            message: 'Already a member',
          });
        }

        // Add user as member
        const avatarColors = [
          '#EF4444', '#F97316', '#F59E0B', '#84CC16',
          '#10B981', '#06B6D4', '#3B82F6', '#6366F1',
          '#8B5CF6', '#A855F7', '#EC4899', '#F43F5E',
        ];
        let hash = 0;
        for (let i = 0; i < userId.length; i++) {
          hash = userId.charCodeAt(i) + ((hash << 5) - hash);
        }
        const avatarColor = avatarColors[Math.abs(hash) % avatarColors.length];

        await memberRef.set({
          role: 'member',
          displayName: displayName || email.split('@')[0],
          email,
          avatarColor,
          joinedAt: Timestamp.now(),
        });

        foundWorkspaceId = wsDoc.id;
        break;
      }
    }

    if (!foundWorkspaceId) {
      return NextResponse.json({ error: 'Invalid invite link' }, { status: 404 });
    }

    return NextResponse.json({ workspaceId: foundWorkspaceId });
  } catch (error) {
    console.error('Invite error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
