import type { ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';
import styles from './Buttons.module.css';

type NativeButton = ButtonHTMLAttributes<HTMLButtonElement>;

export interface KqButtonProps extends NativeButton {
  /** Stretch to the full width of the container. */
  block?: boolean;
}

/** Main call to action. In calm mode (`data-mode="calm"` ancestor) it turns blue with no 3D base. */
export function PrimaryButton({ block, className, type = 'button', ...rest }: KqButtonProps) {
  return <button type={type} className={clsx(styles.primary, block && styles.block, className)} {...rest} />;
}

/** Bordered white button, e.g. "ไม่ทราบ" / "ข้าม" / "ย้อนกลับ". */
export function SecondaryButton({ block, className, type = 'button', ...rest }: KqButtonProps) {
  return <button type={type} className={clsx(styles.secondary, block && styles.block, className)} {...rest} />;
}

export interface TextLinkProps extends NativeButton {
  tone?: 'muted' | 'primary';
}

/** Low-emphasis action such as "ไม่ยินยอม". */
export function TextLink({ tone = 'muted', className, type = 'button', ...rest }: TextLinkProps) {
  return (
    <button
      type={type}
      className={clsx(styles.link, tone === 'primary' && styles.linkPrimary, className)}
      {...rest}
    />
  );
}
