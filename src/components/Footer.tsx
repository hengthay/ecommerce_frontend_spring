import { LuLeaf } from 'react-icons/lu';
import { Link } from 'react-router';

const Footer = () => {
  return (
    <footer className="border-t border-border-soft bg-surface">
        <div className="w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-[12px]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <LuLeaf className="w-4 h-4 text-primary stroke-[2.2]" />
              <span className="font-serif text-[15px] font-medium text-heading">
                Loom &amp; Field
              </span>
            </div>
            <p className="text-body max-w-60 leading-relaxed">
              Thoughtfully crafted everyday garments in natural fibers.
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="font-semibold text-heading mb-2">Customer Care</p>
            <div>
              <Link to="/orders" className="text-body hover:text-heading">
                Track Order
              </Link>
            </div>
            <div>
              <Link to="/profile" className="text-body hover:text-heading">
                Update Profile &amp; Addresses
              </Link>
            </div>
            <div>
              <Link to="/login" className="text-body hover:text-heading">
                Sign in
              </Link>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-semibold text-heading mb-2">Operations</p>
            <div>
              <Link to="/admin/products" className="text-body hover:text-heading">
                Admin Inventory Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>
  )
}

export default Footer