export function Stars({ count }: { count: number }) {
  return (
    <div className="stars" aria-label={`${count} de 3 estrelas`}>
      {[1, 2, 3].map((star) => (
        <span key={star} className={star <= count ? "star active" : "star"}>
          ★
        </span>
      ))}
    </div>
  );
}
