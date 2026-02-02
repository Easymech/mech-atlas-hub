const brands = [
  "Caterpillar",
  "Komatsu",
  "Volvo",
  "John Deere",
  "Case",
  "New Holland",
  "JCB",
  "Hitachi",
];

export function BrandsSection() {
  return (
    <section className="py-12 border-t border-border">
      <div className="container mx-auto px-4">
        <p className="text-center text-sm text-muted-foreground mb-8">
          Documentação técnica de mais de 120 fabricantes
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12 opacity-60">
          {brands.map((brand) => (
            <span
              key={brand}
              className="text-lg font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
