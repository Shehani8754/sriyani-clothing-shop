package lk.sriyani.clothingshop.config;

import lk.sriyani.clothingshop.entity.*;
import lk.sriyani.clothingshop.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Seeds the database with the same 12 demo products already shown by the static
 * frontend (frontend/js/products.js), plus one admin and one customer test account,
 * so the API has realistic data to browse/order against from the first run.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final InventoryRepository inventoryRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(CategoryRepository categoryRepository, ProductRepository productRepository,
                       ProductVariantRepository variantRepository, InventoryRepository inventoryRepository,
                       UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.inventoryRepository = inventoryRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) {
            return;
        }

        Category men = categoryRepository.save(Category.builder().categoryName("men").build());
        Category women = categoryRepository.save(Category.builder().categoryName("women").build());
        Category children = categoryRepository.save(Category.builder().categoryName("children").build());

        seedProduct(men, "SCS-101", "Men's Casual Shirt", bd(3500), null, "new", "featured",
                "A breathable cotton shirt with a relaxed fit — dress it up for the office or roll the sleeves for weekend ease.",
                "assets/images/mens-casual-shirt.jpg", "Man wearing a crisp white long-sleeve casual shirt with dark trousers",
                "S", "M", "L", "XL");

        seedProduct(women, "SCS-102", "Women's Floral Dress", bd(4800), null, "new", "featured",
                "A soft, flowing wrap dress in a romantic floral print. Light enough for warm island afternoons.",
                "assets/images/womens-floral-dress.jpg", "Woman in a flowing cream wrap dress with a red rose floral print",
                "XS", "S", "M", "L");

        seedProduct(men, "SCS-103", "Men's Denim Jeans", bd(5200), bd(4400), "sale", "featured",
                "Classic five-pocket jeans in durable stretch denim with a modern straight-leg cut.",
                "assets/images/mens-denim-jeans.jpg", "Folded pairs of blue and black denim jeans laid on a dark surface",
                "30", "32", "34", "36");

        seedProduct(children, "SCS-104", "Children's Casual Outfit", bd(2900), null, "new", "featured",
                "A comfy zip jacket and jogger set made for play days, school runs and everything in between.",
                "assets/images/childrens-casual-outfit.jpg", "Young boy in a green and navy zip track jacket holding a skateboard",
                "3-4Y", "5-6Y", "7-8Y", "9-10Y");

        seedProduct(women, "SCS-105", "Women's Summer Top", bd(2500), null, null, "featured",
                "A light cotton top with hand-finished floral embroidery and a tie-front hem.",
                "assets/images/womens-summer-top.jpg", "Woman wearing a white cropped summer top with delicate floral embroidery",
                "XS", "S", "M", "L");

        seedProduct(men, "SCS-106", "Men's Cotton Crew T-Shirt", bd(2800), null, null, "featured",
                "An everyday essential in heavyweight combed cotton that keeps its shape wash after wash.",
                "assets/images/mens-crew-tshirt.jpg", "Bearded man wearing a plain white crew-neck cotton T-shirt",
                "S", "M", "L", "XL", "XXL");

        seedProduct(women, "SCS-107", "Women's Blush Jogger Pants", bd(3900), bd(3100), "sale", "featured",
                "High-waisted joggers in a fluid satin-touch fabric — relaxed tailoring for day-to-night wear.",
                "assets/images/womens-jogger-pants.jpg", "Woman wearing blush pink high-waisted jogger pants with heeled sandals",
                "XS", "S", "M", "L");

        seedProduct(men, "SCS-108", "Men's Navy Tailored Blazer", bd(12500), null, null, "featured",
                "A sharp single-breasted blazer with a slim silhouette, perfect for weddings and formal events.",
                "assets/images/mens-navy-blazer.jpg", "Man in a navy tailored blazer and trousers with a white shirt and brown shoes",
                "38", "40", "42", "44");

        seedProduct(men, "SCS-201", "Men's Rust Bomber Jacket", bd(7800), null, "new", "new",
                "A lightweight bomber with ribbed trims and a utility sleeve pocket in a warm rust tone.",
                "assets/images/mens-bomber-jacket.jpg", "Rust-orange zip-up bomber jacket held on a hanger",
                "S", "M", "L", "XL");

        seedProduct(women, "SCS-202", "Women's Crimson Evening Gown", bd(9500), null, "new", "new",
                "A statement gown with a fitted bodice and flowing drape — made for celebrations.",
                "assets/images/womens-evening-gown.jpg", "Woman in a crimson red evening gown with a dramatic draped train",
                "XS", "S", "M", "L");

        seedProduct(children, "SCS-203", "Girls' Polka Dot Blouse", bd(2200), null, "new", "new",
                "A playful oversized blouse in soft cotton with a classic black polka dot print.",
                "assets/images/girls-polka-dot-top.jpg", "Little girl wearing a white polka dot blouse in front of red flowers",
                "2-3Y", "4-5Y", "6-7Y", "8-9Y");

        seedProduct(men, "SCS-204", "Men's Tan Biker Jacket", bd(11900), null, "new", "new",
                "An asymmetric-zip biker jacket in supple tan faux leather — a modern wardrobe icon.",
                "assets/images/mens-biker-jacket.jpg", "Man in a tan faux-leather biker jacket with a shirt and tie",
                "S", "M", "L", "XL");

        seedUser("Admin User", "admin@sriyani.lk", "Admin@123", Role.ADMIN);
        seedUser("Demo Customer", "customer@sriyani.lk", "Customer@123", Role.CUSTOMER);
    }

    private void seedProduct(Category category, String code, String name, BigDecimal price, BigDecimal salePrice,
                              String badge, String collection, String description, String imageUrl, String imageAlt,
                              String... sizes) {
        Product product = Product.builder()
                .category(category)
                .productCode(code)
                .name(name)
                .description(description)
                .price(price)
                .salePrice(salePrice)
                .badge(badge)
                .collection(collection)
                .imageUrl(imageUrl)
                .imageAlt(imageAlt)
                .build();
        product = productRepository.save(product);

        for (String size : sizes) {
            ProductVariant variant = ProductVariant.builder()
                    .product(product)
                    .size(size)
                    .colour(null)
                    .sku(code + "-" + size)
                    .build();
            variant = variantRepository.save(variant);
            inventoryRepository.save(Inventory.builder().variant(variant).quantity(50).build());
        }
    }

    private void seedUser(String name, String email, String rawPassword, Role role) {
        if (userRepository.existsByEmail(email)) {
            return;
        }
        userRepository.save(User.builder()
                .name(name)
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .role(role)
                .build());
    }

    private BigDecimal bd(int amount) {
        return BigDecimal.valueOf(amount);
    }
}
