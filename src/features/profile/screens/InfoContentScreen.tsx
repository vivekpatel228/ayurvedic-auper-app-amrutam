import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { useTheme } from '../../../core/theme';
import { useToast } from '../../../components/feedback/ToastContext';

interface SectionContent {
  title: string;
  paragraphs: string[];
}

interface InfoScreenProps {
  navigation: any;
  title: string;
  subtitle?: string;
  sections: SectionContent[];
}

export const GenericInfoScreen: React.FC<InfoScreenProps> = ({
  navigation,
  title,
  subtitle,
  sections,
}) => {
  const { colors, borderRadius, shadows } = useTheme();

  return (
    <ScreenContainer testID={`info-screen-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <Header
        title={title}
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {subtitle && (
          <Text style={[styles.subtitleText, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}

        {sections.map((sec, idx) => (
          <View
            key={idx}
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
          >
            <Text style={[styles.sectionHeading, { color: colors.primary }]}>
              {sec.title}
            </Text>
            {sec.paragraphs.map((p, pIdx) => (
              <Text
                key={pIdx}
                style={[styles.paragraphText, { color: colors.text, borderTopColor: colors.borderSubtle }]}
              >
                {p}
              </Text>
            ))}
          </View>
        ))}

        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          Last updated: August 2026 • Amrutam Ayurvedic Health Platform
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
};

// 1. Terms and Conditions Screen
export const TermsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const termsSections: SectionContent[] = [
    {
      title: '1. Acceptance of Ayurvedic Services',
      paragraphs: [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
      ],
    },
    {
      title: '2. Medical Consultations & Disclaimers',
      paragraphs: [
        'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.',
        'Integer in mauris eu nibh euismod gravida. Duis ac tellus et risus vulputate vehicula. Donec lobortis risus a elit. Etiam tempor. Ut ullamcorper, ligula eu tempor congue, eros est euismod turpis, id tincidunt sapien risus a quam.',
      ],
    },
    {
      title: '3. Herbal Products & Orders',
      paragraphs: [
        'Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Proin pharetra nonummy pede. Mauris et orci. Aenean nec lorem.',
        'In porttitor. Donec laoreet nonummy augue. Suspendisse dui purus, scelerisque at, vulputate vitae, pretium mattis, nunc. Mauris eget neque at sem venenatis eleifend. Ut nonummy.',
      ],
    },
    {
      title: '4. Limitation of Liability',
      paragraphs: [
        'Fusce aliquet pede non pede. Suspendisse dapibus lorem pellentesque magna. Integer nulla donec blandit feugiat ligula. Donec hendrerit, felis et imperdiet euismod, purus ipsum pretium metus, in lacinia nulla nisl eu sapien.',
      ],
    },
  ];

  return (
    <GenericInfoScreen
      navigation={navigation}
      title="Terms & Conditions"
      subtitle="Please read these terms carefully before using Amrutam Ayurvedic Platform services."
      sections={termsSections}
    />
  );
};

// 2. Privacy Policy Screen
export const PrivacyScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const privacySections: SectionContent[] = [
    {
      title: '1. Information We Collect',
      paragraphs: [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet.',
        'Duis sagittis ipsum. Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla. Class aptent taciti sociosqu ad litora torquent per conubia nostra.',
      ],
    },
    {
      title: '2. Health Records & Clinical Confidentiality',
      paragraphs: [
        'Sed dignissim lacinia nunc. Curabitur tortor. Pellentesque nibh. Aenean quam. In scelerisque sem at dolor. Maecenas mattis. Sed convallis tristique sem. Proin ut ligula vel nunc egestas porttitor.',
        'Morbi lectus risus, iaculis vel, suscipit quis, luctus non, massa. Fusce ac turpis quis ligula lacinia aliquet. Mauris ipsum. Nulla metus metus, ullamcorper vel, tincidunt sed, euismod in, nibh.',
      ],
    },
    {
      title: '3. Data Security & Encryption',
      paragraphs: [
        'Quisque volutpat condimentum velit. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Nam nec ante. Sed lacinia, urna non tincidunt mattis, tortor neque adipiscing diam, a cursus ipsum ante quis turpis.',
      ],
    },
    {
      title: '4. Third-Party Disclosures',
      paragraphs: [
        'Nulla facilisi. Ut fringilla. Suspendisse potenti. Nunc feugiat mi a tellus consequat imperdiet. Vestibulum sapien. Proin quam. Etiam ultrices. Suspendisse in justo eu magna luctus suscipit.',
      ],
    },
  ];

  return (
    <GenericInfoScreen
      navigation={navigation}
      title="Privacy Policy"
      subtitle="Learn how we protect and manage your personal details and Ayurvedic health records."
      sections={privacySections}
    />
  );
};

// 3. Help & Support Screen
export const HelpScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, borderRadius, shadows } = useTheme();
  const { showInfo } = useToast();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How do I book an Ayurvedic Doctor consultation?',
      a: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Navigate to the Doctors tab, choose your specialist, pick a preferred date and time slot, and complete the instant confirmation.',
    },
    {
      q: 'Are Amrutam herbal formulations 100% authentic?',
      a: 'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. All ingredients are organically harvested and formulated according to classical Ayurvedic treatises.',
    },
    {
      q: 'How does offline synchronization work?',
      a: 'Pellentesque habitant morbi tristique senectus et netus. When offline, appointments and checkouts are saved locally and synced automatically when network resumes.',
    },
    {
      q: 'Can I upload my previous medical prescriptions?',
      a: 'Duis aute irure dolor in reprehenderit in voluptate. Yes, go to the Health Records tab and tap "Add Health Record" to upload lab documents and notes.',
    },
    {
      q: 'How do I track my remedy delivery status?',
      a: 'Integer in mauris eu nibh euismod gravida. Open Profile > My Orders to view live tracking IDs and delivery milestones.',
    },
  ];

  return (
    <ScreenContainer testID="help-support-screen">
      <Header
        title="Help & Support"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Contact Support Card */}
        <View
          style={[
            styles.contactSupportCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.borderSubtle,
              borderRadius: borderRadius.md,
            },
            shadows.subtle,
          ]}
        >
          <View style={styles.contactHeaderRow}>
            <Ionicons name="headset-outline" size={24} color={colors.primary} />
            <View style={styles.contactHeaderMeta}>
              <Text style={[styles.contactTitle, { color: colors.text }]}>Need Assistance?</Text>
              <Text style={[styles.contactSub, { color: colors.textMuted }]}>Our Ayurvedic care experts are available 24/7</Text>
            </View>
          </View>

          <View style={styles.supportBtnsRow}>
            <TouchableOpacity
              style={[styles.supportBtn, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}
              onPress={() => showInfo('Support Hotline: +91 800 123 4567')}
            >
              <Ionicons name="call-outline" size={16} color={colors.primary} />
              <Text style={[styles.supportBtnText, { color: colors.text }]}>Call Us</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.supportBtn, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}
              onPress={() => showInfo('Support Email: support@amrutam.co.in')}
            >
              <Ionicons name="mail-outline" size={16} color={colors.primary} />
              <Text style={[styles.supportBtnText, { color: colors.text }]}>Email Support</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FAQs Section */}
        <Text style={[styles.sectionHeadingTitle, { color: colors.text }]}>
          Frequently Asked Questions
        </Text>

        <View style={styles.faqsList}>
          {faqs.map((faq, idx) => {
            const isExpanded = expandedFaq === idx;
            return (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.faqCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderSubtle,
                    borderRadius: borderRadius.md,
                  },
                  shadows.subtle,
                ]}
                onPress={() => setExpandedFaq(isExpanded ? null : idx)}
                activeOpacity={0.8}
              >
                <View style={styles.faqHeader}>
                  <Text style={[styles.faqQuestion, { color: colors.text }]}>{faq.q}</Text>
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.textMuted}
                  />
                </View>

                {isExpanded && (
                  <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>
                    {faq.a}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          Amrutam Support Center • Version 1.0.0
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  subtitleText: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  sectionCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  paragraphText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  footerText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  contactSupportCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 18,
  },
  contactHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  contactHeaderMeta: {
    marginLeft: 12,
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  contactSub: {
    fontSize: 12,
    marginTop: 2,
  },
  supportBtnsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  supportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  supportBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeadingTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  faqsList: {
    gap: 10,
  },
  faqCard: {
    padding: 14,
    borderWidth: 1,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 10,
  },
  faqAnswer: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
});
