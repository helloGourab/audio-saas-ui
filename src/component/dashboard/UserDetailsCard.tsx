interface UserDetailsCardProps {
  dbUser: {
    id: string;
    email: string;
    displayName: string;
  };
}

export default function UserDetailsCard({ dbUser }: UserDetailsCardProps) {
  return (
    <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-xl">
      <h2 className="text-xl font-semibold mb-4 border-b border-gray-800 pb-2 text-indigo-300">
        User Details
      </h2>
      <div className="space-y-3 font-mono text-sm">
        <p>
          <span className="text-indigo-400">ID:</span> {dbUser.id}
        </p>
        <p>
          <span className="text-indigo-400">Email:</span> {dbUser.email}
        </p>
        <p>
          <span className="text-indigo-400">Display Name:</span>{" "}
          {dbUser.displayName}
        </p>
      </div>
    </div>
  );
}
