import React from "react";
import "./ClientsGrid.css"; // optional if you want a separate css file

export default function ClientsGrid({ clients }) {
  return (
    <div className="clients-grid">
      {clients.map((client, index) => (
        <div className="client-card" key={client.id || index}>
          <p>{client.phone_number}</p>
          <p>{client.id}</p>
          <p>{client.first_name}</p>
          <p>{client.usernames?.active_usernames?.[0]}</p>
        </div>
      ))}
    </div>
  );
}
