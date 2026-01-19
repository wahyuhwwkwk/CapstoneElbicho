const Struk = ({ struk }) => {
  if (!struk) return null;

  return (
    <div className="struk">
      <h2>STRUK PESANAN</h2>
      <p>Kode: <b>{struk.order_code}</b></p>

      <ul>
        {struk.items.map((item, i) => (
          <li key={i}>
            {item.name} x {item.qty} = Rp {item.price * item.qty}
          </li>
        ))}
      </ul>

      <h3>Total: Rp {struk.total}</h3>
      <p>Tunjukkan struk ini ke kasir</p>
    </div>
  );
};

export default Struk;
