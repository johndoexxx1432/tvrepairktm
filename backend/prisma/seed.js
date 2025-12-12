import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
async function main() {
    console.log('Start seeding...');
    // Seed PageContent
    const pagesToSeed = [
        { id: 'about-us', content: { header: { title: 'About TV Repair Kathmandu', subtitle: 'Your trusted local experts.' }, sections: [] } },
        { id: 'services', content: { header: { title: 'Our Services', subtitle: 'Comprehensive repair solutions.' }, serviceItems: [], supportedBrands: [], supportedBrandsSection: { title: "Brands We Service" }, serviceItemsSection: { title: "What We Do" }, closingCta: { title: "Get in Touch", description: "Ready for a repair?", ctaText: "Request Repair", ctaLink: "/repair" } } },
        { id: 'why-choose-us', content: { header: { title: 'Why Choose Us', subtitle: 'The best choice for your TV.' }, benefitItems: [], benefitItemsSection: { title: 'Our Benefits' }, closingCta: { title: "Get Started", description: "Let's fix it", cta1Text: "Repair Now", cta1Link: "/repair" } } },
        { id: 'contact', content: { id: 'contact', header: { title: 'Contact Us', subtitle: 'Get in touch.' }, contactInfo: { address: 'Ason Chowk, Kathmandu', phones: ['+977-9813350052'], email: 'tvrepairkathmandu@gmail.com', hours: 'Sun-Fri: 10am-8pm' }, locationInfo: { mapPlaceholderText: "Map will be available soon.", accessibilityInfo: "Our shop is located on the ground floor." }, formSection: { title: "Send Us a Message" }, detailsSection: { title: "Our Details" } } },
        { id: 'faq', content: { id: 'faq', header: { title: 'FAQ', subtitle: 'Your questions answered.' }, faqListSection: { title: "Common Questions" }, geminiSection: { title: "Ask our AI" } } },
        { id: 'privacy-policy', content: { id: 'privacy-policy', pageTitle: 'Privacy Policy', content: 'Default privacy policy content. Please update.', lastUpdated: new Date().toISOString() } },
        { id: 'terms-of-use', content: { id: 'terms-of-use', pageTitle: 'Terms of Use', content: 'Default terms of use. Please update.', lastUpdated: new Date().toISOString() } },
        { id: 'warranty-info', content: { id: 'warranty-info', pageTitle: 'Warranty Information', content: 'Default warranty info. Please update.', lastUpdated: new Date().toISOString() } },
        { id: 'careers', content: { id: 'careers', pageTitle: 'Careers', introductionText: 'Join our team!', whyWorkWithUsSectionTitle: 'Why Choose Us ?', whyWorkWithUsContent: 'We offer great benefits.', lastUpdated: new Date().toISOString() } },
    ];
    for (const page of pagesToSeed) {
        await prisma.pageContent.upsert({
            where: { id: page.id },
            update: { content: page.content },
            create: { id: page.id, content: page.content },
        });
    }
    // Seed Users
    const hashedPassword = await bcrypt.hash('AdminPassword@123!', 10);
    console.log('Hashed password for admin:', hashedPassword);
    await prisma.user.upsert({
        where: { email: 'tvrepairkathmandu@gmail.com' },
        update: { name: 'Admin User', password: hashedPassword, username: 'admin', role: 'ADMIN' },
        create: { email: 'tvrepairkathmandu@gmail.com', password: hashedPassword, name: 'Admin User', username: 'admin', role: 'ADMIN' },
    });
    console.log('Seeding finished.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
