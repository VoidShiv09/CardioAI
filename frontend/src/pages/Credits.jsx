import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, Users, Database, Code2, BookOpen,
  ExternalLink, ChevronRight, Award, Star, Github
} from 'lucide-react';
import { CONTRIBUTORS, ACKNOWLEDGEMENTS } from '../config/contributors';

/* ─── Icon map for acknowledgement categories ─── */
const CATEGORY_ICONS = { Database, Code2, BookOpen };

/* ─── Contributor Card (Single Featured) ─── */
function ContributorCard({ contributor }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative bg-white rounded-2xl border border-gray-100 shadow-md overflow-hidden
                 transition-all duration-300 hover:shadow-xl max-w-2xl mx-auto"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Top gradient bar */}
      <div className={`h-2 w-full bg-gradient-to-r ${contributor.gradient}`} />

      <div className="p-8 sm:p-10 flex flex-col items-center text-center">
        {/* Photo */}
        <div
          className={`w-32 h-32 rounded-full overflow-hidden border-4 border-teal-200
                       shadow-lg mb-6 transition-transform duration-300 ${hovered ? 'scale-105' : 'scale-100'}`}
        >
          {contributor.image ? (
            <img
              src={contributor.image}
              alt={contributor.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${contributor.gradient}
                           flex items-center justify-center text-white text-3xl font-bold`}
            >
              {contributor.initials}
            </div>
          )}
        </div>

        {/* Name */}
        <h3 className="text-2xl font-bold text-navy-900 mb-1">{contributor.name}</h3>

        {/* Role */}
        <p className="text-teal-700 font-semibold text-sm mb-4">
          {contributor.role} — Chandigarh University
        </p>

        {/* Description */}
        <p className="text-gray-600 text-sm leading-relaxed max-w-lg">
          {contributor.description}
        </p>
      </div>

      {/* Decorative corner accent */}
      <div
        className={`absolute bottom-0 right-0 w-20 h-20 rounded-tl-full opacity-10
                     bg-gradient-to-br ${contributor.gradient}`}
      />
    </div>
  );
}

/* ─── Acknowledgement Item ─── */
function AcknowledgementItem({ item }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors duration-200 group">
      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center mt-0.5">
        <Star className="w-4 h-4 text-teal-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold text-navy-900 text-sm">{item.name}</p>
            {item.authors && (
              <p className="text-xs text-gray-500 mt-0.5">{item.authors}</p>
            )}
            {item.year && (
              <span className="inline-block mt-1 text-xs text-gray-400 font-medium">{item.year}</span>
            )}
          </div>
          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 inline-flex items-center gap-1 text-xs text-teal-600 hover:text-teal-800
                         font-medium transition-colors duration-200 mt-0.5"
            >
              Visit <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
        <p className="text-sm text-gray-600 mt-1 leading-relaxed">{item.description}</p>
      </div>
    </div>
  );
}

/* ─── Acknowledgement Category ─── */
function AcknowledgementCategory({ section, index }) {
  const IconComponent = CATEGORY_ICONS[section.icon] || BookOpen;

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Category header */}
      <div className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-navy-900 to-navy-800 text-white">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
          <IconComponent className="w-4 h-4" />
        </div>
        <h3 className="font-semibold text-base">{section.category}</h3>
        <span className="ml-auto text-xs text-white/60 font-medium">
          {section.items.length} {section.items.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {/* Items */}
      <div className="p-4 space-y-3">
        {section.items.map((item, i) => (
          <AcknowledgementItem key={i} item={item} />
        ))}
      </div>
    </div>
  );
}

/* ─── Main Credits Page ─── */
export default function Credits() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">

      {/* ── Page Hero ── */}
      <div className="relative bg-gradient-to-br from-navy-900 via-navy-800 to-teal-900 text-white overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl" />
          {/* Grid pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl
                          bg-gradient-to-br from-teal-400 to-cyan-500 shadow-lg mb-6">
            <Users className="w-8 h-8 text-white" />
          </div>

          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-teal-300/80 text-sm mb-4">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Credits & Contributors</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
            Credits &amp; Contributors
          </h1>
          <p className="text-lg text-teal-100/80 max-w-xl mx-auto leading-relaxed">
            The creator and open-source resources that made CardioAI possible.
          </p>
        </div>
      </div>

      {/* ── Contributors Section ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                          bg-teal-50 text-teal-700 text-sm font-semibold mb-4 border border-teal-200">
            <Award className="w-4 h-4" />
            Developer
          </div>
          <h2 className="text-3xl font-bold text-navy-900 mb-3">About the Creator</h2>
          <p className="text-gray-500 max-w-lg mx-auto text-sm">
            The person behind CardioAI — built with passion for AI and healthcare.
          </p>
        </div>

        {/* Single featured card */}
        <div className="mb-8">
          {CONTRIBUTORS.map((contributor) => (
            <ContributorCard key={contributor.id} contributor={contributor} />
          ))}
        </div>

        {/* About the Project */}
        <div className="max-w-2xl mx-auto mt-12 bg-white rounded-2xl border border-gray-100 shadow-sm p-8 sm:p-10">
          <h3 className="text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-teal-500" />
            About the Project
          </h3>
          <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
            <p>
              This project, <span className="font-semibold text-navy-900">Heart Disease Detection</span>, aims to predict
              the possibility of heart disease using Machine Learning techniques and relevant medical attributes.
              The system analyzes input data and uses a trained machine learning model to identify patterns associated
              with heart disease. The primary goal is to demonstrate how data science and AI can contribute to healthcare
              by supporting early risk assessment and informed decision-making.
            </p>
            <p>
              <span className="font-semibold text-navy-900">Why I Built This:</span> I built this project out of
              curiosity and a desire to understand how technology can make a meaningful impact on people's lives.
              Heart disease is a major global health concern, and I wanted to explore how Machine Learning could be
              used to analyze medical data and assist in identifying potential health risks.
            </p>
            <p>
              Through this project, I aimed to strengthen my practical knowledge of Machine Learning, data preprocessing,
              model training, and prediction while working on a real-world problem.
            </p>
            <p>
              <span className="font-semibold text-navy-900">Goal:</span> My goal is to continue learning, experimenting,
              and building projects that combine technology with practical applications. This project is one step in my
              journey toward becoming a skilled developer and contributing to the field of AI and Machine Learning.
            </p>
            <p className="text-xs text-gray-400 italic mt-4 pt-4 border-t border-gray-100">
              <strong>Note:</strong> This project is developed for educational purposes and is not intended to replace
              professional medical diagnosis or advice.
            </p>
          </div>
        </div>
      </section>

      {/* ── Divider ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
          <div className="flex items-center gap-2 text-gray-400">
            <Heart className="w-4 h-4 text-teal-500" />
            <span className="text-xs font-medium uppercase tracking-wider">Project Acknowledgements</span>
            <Heart className="w-4 h-4 text-teal-500" />
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
        </div>
      </div>

      {/* ── Acknowledgements Section ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-navy-900 mb-3">Project Acknowledgements</h2>
          <p className="text-gray-500 max-w-2xl mx-auto text-sm leading-relaxed">
            CardioAI is built on the shoulders of excellent open-source libraries, public research datasets, 
            and credible health data sources. We gratefully acknowledge their contributions.
          </p>
        </div>

        <div className="space-y-6">
          {ACKNOWLEDGEMENTS.map((section, index) => (
            <AcknowledgementCategory key={section.category} section={section} index={index} />
          ))}
        </div>
      </section>

      {/* ── CTA Footer ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-gradient-to-br from-teal-600 to-teal-700 rounded-2xl p-8 text-white text-center shadow-lg">
          <Heart className="w-10 h-10 mx-auto mb-4 text-teal-200" />
          <h3 className="text-2xl font-bold mb-2">Ready to try CardioAI?</h3>
          <p className="text-teal-100 mb-6 max-w-md mx-auto text-sm">
            Use our educational heart health risk estimator — always consult a healthcare professional for medical advice.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/assessment"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-teal-700
                         font-semibold rounded-xl hover:bg-teal-50 transition-all duration-200
                         shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <Heart className="w-4 h-4" />
              Start Assessment
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-teal-500/30 text-white
                         border border-white/30 font-semibold rounded-xl hover:bg-teal-500/50
                         transition-all duration-200"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

